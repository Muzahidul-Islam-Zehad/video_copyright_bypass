import React, { useState } from 'react'
import Upload from './components/Upload'
import MethodSelector from './components/MethodSelector'
import Progress from './components/Progress'
import { uploadFile, processVideo } from './api'
import { FileVideo, ShieldAlert } from 'lucide-react'

export default function App() {
  const [file, setFile] = useState(null)
  const [fileId, setFileId] = useState(null)
  const [methods, setMethods] = useState({
    audio_pitch: true,
    audio_speed: true,
    video_grain: true,
    video_crop: true,
    video_color: false,
    audio_noise: false
  })
  const [strengths, setStrengths] = useState({
    audio_pitch: 'low',
    audio_speed: 'low',
    video_grain: 'low',
    video_crop: 'medium',
    video_color: 'low',
    audio_noise: 'low'
  })
  
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  const handleUploadAndProcess = async () => {
    if (!file) return setError('Please upload a video file first.')
    setError('')
    setProcessing(true)

    try {
      const newFileId = await uploadFile(file)
      setFileId(newFileId)
      await processVideo(newFileId, methods, strengths)
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.error || 'Failed to upload/process file')
      setProcessing(false)
    }
  }

  const handleReset = () => {
    setFile(null)
    setFileId(null)
    setProcessing(false)
    setError('')
  }

  return (
    <div className="max-w-4xl mx-auto p-8 font-sans">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-700">
        <h1 className="text-3xl font-extrabold text-gray-100 tracking-tight flex items-center">
          <FileVideo className="text-blue-500 mr-3 h-8 w-8" /> 
          Video Bypass Scrubber
        </h1>
        <ShieldAlert className="text-red-500 h-6 w-6" title="Local Private Processing Only" />
      </div>

      {!processing && !fileId ? (
        <div className="space-y-6">
          <Upload file={file} setFile={setFile} onUpload={() => {}} />
          
          <MethodSelector 
            methods={methods} setMethods={setMethods}
            strengths={strengths} setStrengths={setStrengths}
          />
          
          {error && <div className="text-red-400 bg-red-900/30 p-3 border border-red-800 rounded">{error}</div>}

          <div className="pt-6 border-t border-gray-700">
            <button 
              onClick={handleUploadAndProcess}
              className="w-full py-4 text-lg font-bold rounded-lg shadow-lg hover:bg-blue-600 transition bg-blue-700 text-white disabled:opacity-50"
              disabled={!file}
            >
              Scrub Fingerprints & Process
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <Progress fileId={fileId} />
          
          <button 
            onClick={handleReset}
            className="text-gray-400 hover:text-white underline text-sm mt-4"
          >
            Start Over
          </button>
        </div>
      )}
    </div>
  )
}
