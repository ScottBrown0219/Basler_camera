using Microsoft.AspNetCore.Mvc;
using ImageProcessorApi.Services;
using System.Threading.Tasks;

namespace ImageProcessorApi.Controllers
{
    [ApiController]
    [Route("image")]
    public class ImageController : ControllerBase
    {
        private readonly ILogger<ImageController> _logger;
        private readonly ImageProcessingService _imageProcessingService;

        public ImageController(ILogger<ImageController> logger, ImageProcessingService imageProcessingService)
        {
            _logger = logger;
            _imageProcessingService = imageProcessingService;
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadImage(IFormFile image)
        {
            if (image == null || image.Length == 0)
            {
                return BadRequest("No image uploaded.");
            }

            var circleInfo = await _imageProcessingService.ProcessImageAsync(image);
            if (circleInfo == null)
            {
                return NotFound("No circles detected.");
            }

            return Ok(circleInfo); // Return the CircleInfo object as JSON
        }
    }
}