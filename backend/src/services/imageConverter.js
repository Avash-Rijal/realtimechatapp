import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const convertImageToAudio = async (imageFile) => {
  return new Promise((resolve, reject) => {
    try {
      console.log(`[Converter Hook] Initiating conversion on: ${imageFile.path}`);
      
      // Ensure the output file name and path
      const outputAudioName = `enc_audio_${Date.now()}.wav`;
      const outputPath = path.join(process.cwd(), 'uploads', outputAudioName);
      
      const pythonScriptPath = path.join(__dirname, '..', 'utils', 'sstv_converter.py');
      const command = `python "${pythonScriptPath}" "${imageFile.path}" "${outputPath}"`;
      
      exec(command, (error, stdout, stderr) => {
        if (error) {
          console.error(`[Converter Error] ${error.message}`);
          return reject(error);
        }
        if (stderr) {
          console.error(`[Converter Stderr] ${stderr}`);
        }
        
        console.log(`[Converter Hook] Completed. Emitting artifact: ${outputAudioName}`);
        console.log(stdout);
        
        // Return the static path string accessible by the React frontend
        resolve(`/uploads/${outputAudioName}`);
      });
    } catch (error) {
      reject(error);
    }
  });
};
