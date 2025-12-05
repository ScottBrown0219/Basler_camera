import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';

const ResultDisplay = ({ results }) => {
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="analysis results">
        <TableHead>
          <TableRow>
            <TableCell>Image Name</TableCell>
            <TableCell>Manufacturer</TableCell>
            <TableCell>Model</TableCell>
            <TableCell>Type</TableCell>
            <TableCell align="right">Confidence</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {results.map((result, idx) => (
            <TableRow
              key={idx}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">
                {result.filename}
              </TableCell>
              <TableCell>
                {Array.isArray(result.manufacturer) ? 
                  result.manufacturer.join(', ') : result.manufacturer}
              </TableCell>
              <TableCell>
                {Array.isArray(result.model) ? 
                  result.model.join(', ') : result.model}
              </TableCell>
              <TableCell>
                {Array.isArray(result.type) ? 
                  result.type.join(', ') : result.type}
              </TableCell>
              <TableCell align="right">
                {Array.isArray(result.confidence) ? 
                  `${(result.confidence[0] * 100).toFixed(2)}%` : 
                  `${(result.confidence * 100).toFixed(2)}%`}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ResultDisplay;
