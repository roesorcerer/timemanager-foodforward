import 'dotenv/config';
import type { ExpoConfig } from '@expo/config-types';
import appJson from './app.json' assert { type: 'json' };

export default ({ config }: { config: ExpoConfig }): ExpoConfig => ({
  ...config,
  extra: {
    ...config.extra,
    API_URL: process.env.EXPO_PUBLIC_API_URL,
  },
});
