import { Platform } from 'react-native';

const LAN_HOST = '192.168.1.34';
const host = Platform.OS === 'web'
  ? 'localhost'
  : Platform.OS === 'ios'
    ? 'localhost'
    : LAN_HOST;

export const REPARTIDOR_ID = 2;
export const API_URL = `http://${host}/proyecto-react/api_proy/index.php/`;
