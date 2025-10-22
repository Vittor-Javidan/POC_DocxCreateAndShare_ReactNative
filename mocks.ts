import { Asset } from 'expo-asset';
import { Directory, File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';


import { Zip } from './Zip/Zip';
import { APP_ROOT_PATH, IMAGES_PATH, TEMP_PATH } from './Globals';
import { FileSystemService } from './FileService';
import { Docx } from './Docx';

export async function resetMainFolder() {
  console.log('Resetting main folder at:', APP_ROOT_PATH);
  const mainDir = new Directory(APP_ROOT_PATH);
  if (!mainDir.exists) {
    mainDir.create();
    new Directory(TEMP_PATH).create();
    new Directory(IMAGES_PATH).create();
  } else {
    FileSystemService.delete({ directory: APP_ROOT_PATH });
    mainDir.create();
    new Directory(TEMP_PATH).create();
    new Directory(IMAGES_PATH).create();
  }
}

export function readMockFolderFiles() {
  console.log('Files in mocked folder:', new Directory(APP_ROOT_PATH).list().map(f => f.name));
  console.log('Files in temp folder:', new Directory(TEMP_PATH).list().map(f => f.name));
  console.log('Files in images subfolder:', new Directory(IMAGES_PATH).list().map(f => f.name));
}

export async function copyAssetsToMockedMediaFolder() {

  const assets = [
    Asset.fromModule(require('./assets/speaker1.jpg')),
    Asset.fromModule(require('./assets/speaker2.jpg')),
    Asset.fromModule(require('./assets/speaker3.jpg')),
    Asset.fromModule(require('./assets/speaker4.jpg')),
    Asset.fromModule(require('./assets/speaker5.jpg')),
    Asset.fromModule(require('./assets/speaker6.jpg')),
    Asset.fromModule(require('./assets/speaker7.jpg')),
    Asset.fromModule(require('./assets/speaker8.jpg')),
    Asset.fromModule(require('./assets/speaker9.jpg')),
    Asset.fromModule(require('./assets/speaker10.jpg')),
  ]


  console.log('Copying assets to mocked folder...');
  try {
    for (let index = 0; index < assets.length; index++) {
      const asset = assets[index];
      const downloadedAsset = await asset.downloadAsync()
      console.log(`Copying asset ${index + 1}/${assets.length}:`, downloadedAsset.localUri);
      const data = new File(downloadedAsset.localUri!).base64Sync();
      const file = new File(`${IMAGES_PATH}/speaker${index + 1}.jpg`);
      console.log(`speaker${index + 1}.jpg`)
      file.write(data, { encoding: 'base64' });
    }
  } catch (error) {
    console.error('Error copying assets to mocked folder:', error);
  }
  console.log('All assets copied to mocked folder.');
}

export async function createDocxFiles() {
  await Docx.build({
    document: [
      await Docx.image({ id_picture: 'speaker1' }),
      await Docx.image({ id_picture: 'speaker2' }),
      await Docx.image({ id_picture: 'speaker3' }),
      await Docx.image({ id_picture: 'speaker4' }),
      await Docx.image({ id_picture: 'speaker5' }),
      await Docx.image({ id_picture: 'speaker6' }),
      await Docx.image({ id_picture: 'speaker7' }),
      await Docx.image({ id_picture: 'speaker8' }),
      await Docx.image({ id_picture: 'speaker9' }),
      await Docx.image({ id_picture: 'speaker10' }),
    ],
    feedback: (message: string) => {
      console.log(message);
    }
  })
}

export function zipMockedFolder() {
  try {
    Zip.createDocxFromFolder({
      folderPath: TEMP_PATH,
      outputPath: TEMP_PATH,
      filename: 'output.docx',
      feedback: (msg: string) => console.log(msg),
    })
  } catch (error) {
    console.error('Error creating zip from mocked folder:', error);
  }
}

export async function share(): Promise<void> {
  await Sharing.shareAsync(`${TEMP_PATH}/output.docx`);
}
