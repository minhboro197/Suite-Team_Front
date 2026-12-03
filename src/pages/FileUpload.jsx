import { useEffect, useState } from 'react';
import axios from 'axios';
import { awsApi } from '../services/api';

const FileUpload = ({closeFileUpload, onUploaded}) => {
  const [fileCount, setFileCount] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState({});
  const [fileQuantityWarning, setFileQuantityWarning] = useState(false);
  const [fileSizeWarning, setFileSizeWarning] = useState(false);
  const [error, setError] = useState(null);
  const handleFileChange = (e) => {
    setFileQuantityWarning(false);
    setFileSizeWarning(false);
    setError(null);
    const MAX_FILE_SIZE = 100 * 1024 * 1024;
    if(e.target.files) {
      const files = Array.from(e.target.files);
      if(files.length > 5){
        e.target.value="";
        setFileQuantityWarning(true);
        setUploadStatus({});
        return;
      }
      const isTooLarge = files.some(file => file.size > MAX_FILE_SIZE);
      if(isTooLarge){
        e.target.value="";
        setFileSizeWarning(true);
        setUploadStatus({});
        return;
      }
      setFileCount(files.length);

      setSelectedFiles(files);
      setUploadStatus({});
    }
  };

  const uploadAFile = async (file) => {
    var response = "";
    const directory = localStorage.getItem("activeProject") + "/" + localStorage.getItem("activeTeam") + "/" + file.name
    try {
      response = await awsApi.getPresignedUpload({'fileName': directory, 'fileType': file.type})
    } catch (error) {
      setUploadStatus((prev) => ({...prev, [file.name]: 'error'}));
      setError("Too many request try again later");
      console.error("Failed to fetch presigned url", error);
    }

    try{
      setUploadStatus((prev) => ({...prev, [file.name]: 'uploading'}));
      const uploadResult = await awsApi.uploadToS3(response.data,file);

      setUploadStatus((prev) => ({...prev, [file.name]: 'uploaded'}));
      onUploaded(directory);
      //console.log(uploadResult);
    }catch (error){
      setUploadStatus((prev) => ({...prev, [file.name]: 'error'}));
      console.error("Failed to upload files", error);
    }
  }

  const handleMultipleFile = async () => {
    if (selectedFiles.length == 0) return;
    setUploading(true);
    const uploadPromises = selectedFiles.map((file) => uploadAFile(file));
    await Promise.all(uploadPromises);
    setUploading(false);
  }


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/50" onClick={closeFileUpload}>
        <div className="flex flex-col w-1/2 border rounded items-center justify-around px-4 bg-white" onClick={(e) => e.stopPropagation()}>
          <div className='relative flex items-center justify-center w-full'>
            <h1 className="text-lg font-semibold text-center">
              Choose maximum 5 files, each file 100mb
            </h1>
            <span onClick={closeFileUpload} className="cursor-pointer">
              <i className="fa-solid fa-xmark text-gray-500 hover:text-red-500"></i>
            </span>
          </div>
          {fileQuantityWarning && (
            <h1>Too many file</h1>
          )}
          {fileSizeWarning && (
            <h1>File too large</h1>
          )}
          {error && (
            <h1> {error} </h1>
          )}
            <input
              type="file"
              multiple
              id="file-upload"
              onChange={handleFileChange}
              className="border rounded h-1/2 w-full"
            />

            {selectedFiles.length > 0 && (
              <>
                <div className='flex flex-col border rounded my-2'>
                  {selectedFiles.map((file,i) => (
                    <div key={i} className='flex justify-between items-center space-x-5 p-2'>
                      <span>{file.name}</span>
                      <span className="font-medium">
                      {!uploadStatus[file.name] && <span className="text-gray-400">Ready</span>}
                      {uploadStatus[file.name] === 'uploading' && <span className="text-blue-500">Uploading...</span>}
                      {uploadStatus[file.name] === 'uploaded' && <span className="text-green-600">Done ✓</span>}
                      {uploadStatus[file.name] === 'error' && <span className="text-red-500">Failed ✕</span>}
                    </span>
                    </div>
                  ))}
                </div>
                    <label onClick={handleMultipleFile}
                    className=" flex justify-center items-center w-50 m-2
                                bg-blue-600 hover:bg-blue-700 text-white font-bold 
                                py-3 px-8 rounded-full shadow-lg cursor-pointer 
                                transition-transform hover:scale-105 active:scale-95 flex items-center gap-2">
                    
                    {/* Button Text */}
                    <span>{fileCount > 1 ? `Upload ${fileCount} files` : 'Upload a file'}</span>
                  </label>
                </>
            )}
            {selectedFiles.length == 0 && (
              <label htmlFor='file-upload'
              className=" flex justify-center items-center w-50 m-2
                          bg-blue-600 hover:bg-blue-700 text-white font-bold 
                          py-3 px-8 rounded-full shadow-lg cursor-pointer 
                          transition-transform hover:scale-105 active:scale-95 flex items-center gap-2">
              
              {/* Button Text */}
              <span>{fileCount > 0 ? `${fileCount} Files Selected` : 'Select Files'}</span>
            </label>
            )}
        </div>
    </div>
  );
};

export default FileUpload;