import { Directory, File } from 'expo-file-system';
import { Zip as FFlateZip, ZipDeflate } from 'fflate';

/**
 * I created this class after a lot debugging with ChatGPT.
 * I needed to zip in the harded way for a single reason:
 * You can't create [Content_Types].xml with the file system,
 * since the brackets are not allowed in file names.
 */
export class Zip {

  static async createDocxFromFolder(o: {
    folderPath: string;
    outputPath: string;
    filename: string;
    feedback: (msg: string) => void;
  }) {
    const { folderPath, outputPath, feedback } = o;

    feedback('Creating output file stream...');
    console.log('Creating output file stream...');
    const outputFile = new File(`${outputPath}/${o.filename}`);
    const writable = outputFile.writableStream();
    const writer = writable.getWriter();

    feedback('Initializing ZIP streaming...');
    console.log('Initializing ZIP streaming...');
    const zip = new FFlateZip(async (err, data, final) => {
      if (err) throw err;
      if (data && data.length > 0) {
        await writer.write(data);
      }
      if (final) {
        feedback('Finalizing ZIP file...');
        await writer.close();
      }
    });

    feedback('Adding files to ZIP...');
    await this.addFilesRecursive({
      zip,
      currentPath: folderPath,
      basePath: folderPath,
      fileName: o.filename,
      feedback: (message) => feedback(message),
    });

    feedback('Closing ZIP...');
    zip.end(); // signals completion
  }

  /**
   * Read all files recursively in the folder
   */
  private static async addFilesRecursive(o: {
    zip: FFlateZip;
    currentPath: string;
    basePath: string;
    fileName: string;
    feedback: (msg: string) => void;
  }) {
    const { zip, currentPath, basePath, fileName } = o;
    const dir = new Directory(currentPath);
    const items = dir.list();
    const CHUNK_SIZE = 20 * 1024 * 1024; // 2 MB

    for (const item of items) {
      const itemPath = `${currentPath}/${item.name}`;

      // Skip the output ZIP file itself
      if (item.name === fileName || itemPath.endsWith(`/${fileName}`)) {
        console.log(`Skipping output ZIP file: ${itemPath}`);
        continue;
      }

      console.log(`Processing item: ${itemPath}`);
      if (item instanceof File) {
        let relative = itemPath.replace(basePath + '/', '');
        if (relative === 'Content_Types.xml') relative = '[Content_Types].xml';
        o.feedback(`Adding file: ${relative}`);

        const file = new File(itemPath);
        const stream = file.readableStream();
        const reader = stream.getReader();

        const deflater = new ZipDeflate(relative);
        zip.add(deflater);

        let leftover = new Uint8Array(0);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // Combine leftover + current chunk
          const tmp = new Uint8Array(leftover.length + value.length);
          tmp.set(leftover, 0);
          tmp.set(value, leftover.length);

          let offset = 0;
          while (tmp.length - offset >= CHUNK_SIZE) {
            const chunk = tmp.slice(offset, offset + CHUNK_SIZE);
            deflater.push(chunk, false);
            offset += CHUNK_SIZE;
          }

          leftover = tmp.slice(offset);
        }

        // push remaining bytes and mark final
        deflater.push(leftover, true);
      } else if (item instanceof Directory) {
        await this.addFilesRecursive({ ...o, currentPath: itemPath });
      }
    }
  }
}
