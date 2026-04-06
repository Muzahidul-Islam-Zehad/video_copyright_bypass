import React from 'react';
import { UploadCloud } from 'lucide-react';

export default function Upload({ onUpload, file, setFile }) {
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
      <h2 className="text-xl font-bold mb-4 flex items-center"><UploadCloud className="mr-2"/> Upload Video</h2>
      
      <div 
        className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center bg-gray-900 hover:bg-gray-800 transition"
      >
        <input 
          type="file" 
          accept="video/mp4,video/quicktime" 
          onChange={handleFileChange} 
          className="hidden" 
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
          <UploadCloud className="h-12 w-12 text-gray-400 mb-3" />
          <span className="text-gray-300 font-medium">Click to upload a clip</span>
          <span className="text-sm text-gray-500 mt-1">MP4, MOV (up to 500MB)</span>
        </label>
      </div>

      {file && (
        <div className="mt-4 p-3 bg-gray-700 rounded text-sm text-blue-300 flex justify-between items-center">
          <span>{file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
          <button onClick={onUpload} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1 rounded">Upload</button>
        </div>
      )}
    </div>
  );
}
