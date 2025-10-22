import { Paths } from "expo-file-system";

export const APP_ROOT_PATH: string = `${Paths.document.uri.slice(0, -1)}/Mocked`;
export const IMAGES_PATH: string = `${APP_ROOT_PATH}/images`;
export const TEMP_PATH: string = `${APP_ROOT_PATH}/temp`;