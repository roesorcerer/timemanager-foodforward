import { Redirect } from 'expo-router';
import { auth } from '../config/firebase';

export default function Index() {
  const user = auth.currentUser;
  
  // If user is authenticated, redirect to home
  if (user) {
    return <Redirect href="/home" />;
  }
  
  // Otherwise, redirect to auth
  return <Redirect href="/(auth)" />;
} 