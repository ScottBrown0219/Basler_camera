using OpenCvSharp;
using System.IO;
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Threading.Tasks;
using CvSize = OpenCvSharp.Size;
using CvPoint = OpenCvSharp.Point;

namespace ImageProcessorApi.Services
{
    public class ImageProcessingService
    {
        public class CircleInfo
        {
            public int CenterX { get; set; }
            public int CenterY { get; set; }
            public int Radius { get; set; }
            public string ProcessedImage { get; set; } // Base64 string
        }

        public async Task<CircleInfo> ProcessImageAsync(IFormFile image)
        {
            using (var ms = new MemoryStream())
            {
                await image.CopyToAsync(ms);
                var imageBytes = ms.ToArray();
                return ProcessImage(imageBytes);
            }
        }

        public CircleInfo ProcessImage(byte[] imageBytes)
        {
            try
            {
                // Load the image from bytes.
                using (var ms = new MemoryStream(imageBytes))
                {
                    using (var bitmap = new Bitmap(ms))
                    {
                        // Convert System.Drawing.Bitmap to OpenCV Mat
                        using (var src = new Mat(bitmap.Height, bitmap.Width, MatType.CV_8UC3))
                        {
                            BitmapData bitmapData = bitmap.LockBits(new Rectangle(0, 0, bitmap.Width, bitmap.Height), ImageLockMode.ReadOnly, bitmap.PixelFormat);
                            try
                            {
                                unsafe
                                {
                                    byte* pPixels = (byte*)bitmapData.Scan0.ToPointer();
                                    // Copy bitmap data to Mat
                                    for (int y = 0; y < bitmap.Height; y++)
                                    {
                                        byte* row = pPixels + (y * bitmapData.Stride);
                                        for (int x = 0; x < bitmap.Width; x++)
                                        {
                                            int b = row[x * 3];
                                            int g = row[x * 3 + 1];
                                            int r = row[x * 3 + 2];

                                            src.Set(y, x, new Vec3b((byte)b, (byte)g, (byte)r));
                                        }
                                    }
                                }
                                bitmap.UnlockBits(bitmapData);

                                // Convert to grayscale
                                Mat gray = new Mat();
                                Cv2.CvtColor(src, gray, ColorConversionCodes.BGR2GRAY);

                                // Apply Gaussian blur to reduce noise
                                Cv2.GaussianBlur(gray, gray, new CvSize(11, 11), 0);

                                // Apply adaptive thresholding
                                Mat dst = new Mat();
                                Cv2.AdaptiveThreshold(gray, dst, 255, AdaptiveThresholdTypes.GaussianC, ThresholdTypes.Binary, 19, 6);
                                Mat edges = new Mat();
                                Cv2.Canny(dst, edges, 50, 150); // Adjust thresholds

                                // 3. Hough Circle Transform
                                double dp = 1;                  // Inverse ratio of accumulator resolution to image resolution
                                double minDist = src.Rows / 8;     // Minimum distance between circle centers
                                int param1 = 50;                // Canny edge detection upper threshold (if applicable)
                                int param2 = 30;                // Circle center detection threshold
                                int minRadius = 300;                // Minimum radius
                                int maxRadius = 0;                 // Maximum radius (0 = no limit)

                                CircleSegment[] circles = Cv2.HoughCircles(
                                    edges, HoughModes.Gradient, dp, minDist,
                                    param1, param2, minRadius, maxRadius
                                );

                                Mat cdst = new Mat();
                                Mat cdst_copy = new Mat();
                                src.CopyTo(cdst); // Copy source to color destination
                                src.CopyTo(cdst_copy); // Copy source to color destination

                                // 4. Process Detected Circles
                                if (circles.Length > 0)
                                {
                                    // a. Get Circle Information (assuming you want the first detected circle)
                                    CircleSegment firstCircle = circles[0]; // Or implement a selection method (e.g., largest circle)

                                    CvPoint center = new CvPoint(firstCircle.Center.X, firstCircle.Center.Y);
                                    int radius = (int)firstCircle.Radius;

                                    Console.WriteLine($"Center: ({center.X}, {center.Y})");
                                    Console.WriteLine($"Radius: {radius}");

                                    // b. Draw Circle and Center (optional)
                                    Cv2.Circle(cdst, center, radius, Scalar.Red, 2); // Draw circle outline
                                    Cv2.Circle(cdst, center, 3, Scalar.Blue, -1);  // Draw filled center

                                    //Draw Edges
                                    Cv2.CvtColor(edges, cdst_copy, ColorConversionCodes.GRAY2BGR);
                                    Cv2.Circle(cdst_copy, center, radius, Scalar.Red, 2); // Draw circle outline
                                    Cv2.Circle(cdst_copy, center, 3, Scalar.Blue, -1);  // Draw filled center

                                    // Convert processed image to base64 string
                                    byte[] processedImageBytes = cdst_copy.ToBytes(".jpg");
                                    string processedImageBase64 = Convert.ToBase64String(processedImageBytes);

                                    return new CircleInfo
                                    {
                                        CenterX = center.X,
                                        CenterY = center.Y,
                                        Radius = radius,
                                        ProcessedImage = processedImageBase64
                                    };
                                }
                                else
                                {
                                    Console.WriteLine("No circles detected.");
                                    return null;
                                }
                            }
                            finally
                            {
                                // Removed Unlockbits because it was done before.
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error processing image: {ex.Message}");
                return null; // Or throw the exception, depending on your error handling strategy.
            }
        }
    }
}