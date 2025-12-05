import React, { useState } from 'react';
import axios from 'axios';
import { Button, Container, Typography, Box, Paper } from '@mui/material';
import { CloudUpload, Delete } from '@mui/icons-material';

function Imageprocessor() {
    const [selectedImage, setSelectedImage] = useState(null);
    // const [processedImage, setProcessedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [analysisResults, setAnalysisResults] = useState(null);

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
        // setProcessedImage(null); // Clear the previous processed image
    };

    const handleUpload = async () => {
        if (!selectedImage) {
            alert("Please select an image.");
            return;
        }

        const formData = new FormData();
        formData.append('image', selectedImage);
        try {
            const response = await axios.post('http://localhost:7279/image/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                responseType: 'json' // Important for receiving image data
            });
            console.log(response.data, "****************")

            // Create a URL for the processed image
            const circleInfo = response.data;
            console.log("CircleInfo:", circleInfo.centerX);
            // setProcessedImage(imageURL.ProcessedImage);
            setAnalysisResults(circleInfo); // Set analysis results from backend


        } catch (error) {
            console.error("Error uploading image:", error);
            alert("Error uploading image.");
        }
    };

    return (
        <div className="App" width={"100%"} maxWidth="md" sx={{ marginTop: "2rem" }} >
            <Box width={"100%"}>
                <Typography width={"100%"} backgroundColor={"#4da3f3;"} variant="h2">Image Processor</Typography>
                <Paper
                    sx={{
                        p: 3,
                        textAlign: 'center',
                        cursor: 'pointer',
                        backgroundColor: '#f8f8f8',
                        border: '2px dashed #ccc',
                        '&:hover': {
                            border: '2px dashed #2196f3'
                        },
                        marginLeft: "15rem",
                        marginRight: "15rem",
                        position: 'relative'
                    }}
                >
                    <input
                        type="file"
                        // multiple
                        onChange={handleImageChange}
                        accept="image/jpg"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            opacity: 0,
                            cursor: 'pointer',
                            width: '100%'
                        }}
                    />
                    <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                        Drag & drop images here, or click to select files
                    </Typography>
                </Paper>
                {/* <input type="file" onChange={handleImageChange} /> */}
                <Button variant="contained" sx={{ marginTop: "2rem" }} color="primary" onClick={handleUpload} disabled={!selectedImage}>
                    Upload and Process
                </Button>
            </Box>

            <Box className='show'>
                {imagePreview && (
                    <Box>
                        <Typography variant="h3">Selected Image</Typography>
                        <img src={imagePreview} alt="Selected" />
                    </Box>
                )}

                {/* {analysisResults && (
                    <Box>
                        <Typography variant="h3">Processed Image</Typography>
                        <img src={analysisResults.ProcessedImage} alt="Processed" />
                    </Box>
                )} */}
                {analysisResults && (
                    <Box >
                        <Typography variant="h3">Processed Image</Typography>
                        <Box display={"flex"} justifyContent="space-between" alignItems={"center"}>
                            <Box marginRight={"5rem"}>
                                <img src={`data:image/jpeg;base64,${analysisResults.processedImage}`} alt="Processed" />
                            </Box>
                            <Box>
                                <Typography variant="h5">Radius: {analysisResults.radius}</Typography>
                                <Typography variant="h5">CenterX: {analysisResults.centerX}</Typography>
                                <Typography variant="h5">CenterY: {analysisResults.centerY}</Typography>
                            </Box>
                        </Box>

                    </Box>
                )}
            </Box>
        </div>
    );
}

export default Imageprocessor;