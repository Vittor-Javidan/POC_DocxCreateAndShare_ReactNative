import { FileSystemService } from "../FileService";
import { TEMP_PATH } from "../Globals";

export class Docx_Builder {

  baseDirectory =  TEMP_PATH;

  /**
   * @WARNING If you use inside the document an image that don't exist in the imagesFilePath folder, the docx will become corrupted.
   * @WARNING This folder will copy all .jpg files from the imagesFilePath folder to the docx media folder.
   * @throws Error if imagesFilePath does not exist.
  */
  async createWordFolder(o: {
    imagesFilePath:string,
    document: string
    feedback: (message: string) => void
  }) {
    const { imagesFilePath, document } = o;
    FileSystemService.createDirectory({ directory: `${this.baseDirectory}/word` });
    this.createContentTypesFile();
    this.createRelationshipFolder();
    this.createDocumentFile(document)
    this.createRelationshipFile(imagesFilePath);
    this.copyImageFilesToMediaFolder({
      imagesFilePath,
      feedback: (message) => o.feedback(message),
    });
  }

  private createDocumentFile(document: string) {
    FileSystemService.writeFile({
      directory: `${this.baseDirectory}/word/document.xml`,
      encoding: 'utf8',
      data: document,
    })
  }

  private createRelationshipFile(imagesFilePath: string) {
    const imageFiles = Docx_Utils.listImageFiles(imagesFilePath);
    const imageRelationships = imageFiles.map((fileName) => {
      return `<Relationship Id="rId${fileName.slice(0, -4)}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${fileName}"/>`
    })
    FileSystemService.createDirectory({ directory: `${this.baseDirectory}/word/_rels` });
    FileSystemService.writeFile({
      directory: `${this.baseDirectory}/word/_rels/document.xml.rels`,
      encoding: 'utf8',
      data: (
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          imageRelationships.join("") +
        `</Relationships>`
      ),
    })
  }

  private copyImageFilesToMediaFolder(o: {
    imagesFilePath: string,
    feedback: (message: string) => void
  }) {
    const { imagesFilePath } = o;
    const imageFiles = Docx_Utils.listImageFiles(imagesFilePath);
    FileSystemService.createDirectory({ directory: `${this.baseDirectory}/word/media` });
    imageFiles.forEach((fileName) => {
      o.feedback(`Copying image file: ${fileName}`);
      FileSystemService.writeFile({
        directory: `${this.baseDirectory}/word/media/${fileName}`,
        encoding: 'base64',
        data: Docx_Utils.readImageFile(`${imagesFilePath}/${fileName}`),
      })
    });
  }

  private createContentTypesFile() {
    /*
      brackets are not allowed in file names,
      so we need to create `[Content_Types].xml` manually during the zipping process.
    */
    FileSystemService.writeFile({
      directory: `${this.baseDirectory}/Content_Types.xml`,
      encoding: 'utf8',
      data: (
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
          `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
          `<Default Extension="xml" ContentType="application/xml"/>` +
          `<Default Extension="jpg" ContentType="image/jpeg"/>` +
          `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
        `</Types>`    
      )
    })
  }

  private createRelationshipFolder() {
    FileSystemService.createDirectory({ directory: `${this.baseDirectory}/_rels` });
    FileSystemService.writeFile({
      directory: `${this.baseDirectory}/_rels/.rels`,
      encoding: 'utf8',
      data: (
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
        `</Relationships>` 
      )
    })
  }
}

class Docx_Utils {

  static listImageFiles(imagesFilePath: string): string[] {
    const imageFiles = FileSystemService.readDirectory({ directory: imagesFilePath });
    if (!imageFiles) {
      throw new Error(`Images directory not found: ${imagesFilePath}`);
    }
    return imageFiles;
  }

  static readImageFile(imagesFilePath: string): string {
    const fileData = FileSystemService.readFile({
      directory: imagesFilePath,
      encoding: 'base64' }
    );
    if (!fileData) {
      throw new Error(`Image file not found: ${imagesFilePath}`);
    }
    return fileData;
  }
}