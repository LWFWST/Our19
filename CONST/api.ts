// export const API_BASE_URL = 'http://103.45.162.207:44469';
export const API_BASE_URL = 'http://localhost:3000';
export const API_BASE_URL_ANDROID = 'http://192.168.139.207:3000';
export const API_IMAGE = "http://localhost:3001";
export function getBaseUrl(isAndroid:boolean) {
        if (isAndroid) {
            return API_BASE_URL_ANDROID;
        }
        return API_BASE_URL;
}
