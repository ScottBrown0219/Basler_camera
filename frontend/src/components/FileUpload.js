import React, { useState } from 'react';
import axios from 'axios';
import { Button, LinearProgress, Grid, Paper, Typography, Box } from '@mui/material';
import { CloudUpload, Delete } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import ResultDisplay from './ResultDisplay';

const FileUpload = () => {
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState([]);
  const [analysisResults, setAnalysisResults] = useState(null);

  const handleFileChange = (e) => {
    setFiles([...e.target.files]);
  };

  const uploadFiles = async () => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    try {
      const response = await axios.post('http://localhost:7279/image/upload' , formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          setProgress(Math.round((100 * event.loaded) / event.total));
        },
      });
      // setUploadStatus(response.data);
      setAnalysisResults(response.data); // Set analysis results from backend
    } catch (error) {
      console.error('Error uploading files:', error);
    }
  };

  return (
    <Box sx={{ width: '100%', p: 2 }}>
      <Typography variant="h5" gutterBottom>Upload Images for Analysis</Typography>
      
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
          position: 'relative'
        }}
      >
        <input
          type="file"
          multiple
          onChange={handleFileChange}
          accept="image/*"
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
        {files.length > 0 && (
          <Typography variant="body2" color="textSecondary">
            {files.length} file(s) selected
          </Typography>
        )}
      </Paper>

      {files.length > 0 && (
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {files.map((file, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Paper 
                elevation={2} 
                sx={{ 
                  p: 1, 
                  position: 'relative',
                  '&:hover .deleteButton': {
                    opacity: 1
                  }
                }}
              >
                <Box
                  component="img"
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  sx={{
                    width: '100%',
                    height: 200,
                    objectFit: 'cover',
                    borderRadius: 1
                  }}
                />
                <IconButton
                  className="deleteButton"
                  onClick={() => {
                    const newFiles = [...files];
                    newFiles.splice(index, 1);
                    setFiles(newFiles);
                  }}
                  sx={{
                    position: 'absolute',
                    right: 8,
                    top: 8,
                    backgroundColor: 'rgba(255,255,255,0.8)',
                    opacity: 0,
                    transition: 'opacity 0.2s',
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.9)'
                    }
                  }}
                >
                  <Delete />
                </IconButton>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    mt: 1, 
                    display: 'block',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {file.name}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {progress > 0 && (
        <LinearProgress 
          variant="determinate" 
          value={progress} 
          sx={{ mt: 2 }}
        />
      )}

      <Button 
        onClick={uploadFiles} 
        variant="contained" 
        color="primary"
        disabled={files.length === 0}
        sx={{ mt: 2 }}
      >
        Upload
      </Button>

      {/* {analysisResults && <ResultDisplay results={analysisResults} />} */}
    </Box>
  );
};

export default FileUpload;
