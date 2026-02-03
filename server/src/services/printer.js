import ptp from 'pdf-to-printer';
import path from 'path';

export const printFile = async (filePath, options) => {
    return new Promise(async (resolve, reject) => {
        try {
            const fileName = path.basename(filePath);
            console.log(`[PRINTER] Sending ${fileName} to default printer...`);

            // "options" contains { copies, color, size }
            // Note: pdf-to-printer has limited options support depending on driver
            await ptp.print(filePath, {
                copies: options.copies || 1,
            });

            console.log('[PRINTER] Job sent successfully');
            resolve({ success: true, jobId: Date.now() });
        } catch (error) {
            console.error('[PRINTER] Error:', error);
            reject(error);
        }
    });
};
