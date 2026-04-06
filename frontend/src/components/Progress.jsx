import React, { useEffect, useState } from 'react';
import { Loader2, Download, AlertCircle } from 'lucide-react';
import { getStatus, getDownloadUrl } from '../api';

export default function Progress({ fileId }) {
  const [status, setStatus] = useState(null);
  
  useEffect(() => {
    let interval;
    const checkStatus = async () => {
      try {
        const res = await getStatus(fileId);
        setStatus(res);
        if (res.status === 'complete' || res.status === 'error') {
          clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
      }
    };
    
    interval = setInterval(checkStatus, 2000);
    checkStatus();
    
    return () => clearInterval(interval);
  }, [fileId]);

  if (!status) return null;

  return (
    <div className="mt-8 bg-gray-800 p-6 rounded-lg border border-gray-700">
      <h3 className="text-lg font-semibold mb-3">Processing Status</h3>
      
      {status.status === 'error' ? (
        <div className="text-red-400 flex items-center bg-red-900/40 p-4 border border-red-800 rounded">
          <AlertCircle className="mr-2" /> Error processing video: {status.message || 'Unknown error'}
        </div>
      ) : (
        <div>
          <div className="flex justify-between text-sm mb-2 font-medium">
            <span className={status.status === 'complete' ? 'text-green-400' : 'text-blue-400'}>
              {status.status === 'complete' ? 'Ready!' : 'Scrubbing video & audio fingerprints...'}
            </span>
            <span className="text-gray-400">{status.progress || 0}%</span>
          </div>
          
          <div className="w-full bg-gray-700 rounded-full h-3 mb-4 overflow-hidden shadow-inner">
            <div 
              className={`h-3 rounded-full transition-all duration-500 flex items-center justify-center ${status.status === 'complete' ? 'bg-green-500' : 'bg-blue-600'}`}
              style={{ width: `${status.progress || 0}%` }}
            >
              {status.status !== 'complete' && <div className="h-full w-full bg-stripes animate-pulse"></div>}
            </div>
          </div>
          
          {status.status === 'complete' && (
            <a 
              href={getDownloadUrl(fileId)} 
              download 
              className="mt-6 flex w-full justify-center items-center py-3 px-4 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold shadow-lg"
            >
              <Download className="mr-2" /> Download Scrubber Output
            </a>
          )}
        </div>
      )}
    </div>
  );
}
