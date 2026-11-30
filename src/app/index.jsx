import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { DEMO_MODE } from '../context/StudentPortalContext';

export default function Index() {
    const { session, loading } = useAuth();

    if (DEMO_MODE) return <Redirect href="/(tabs)/home" />;

    if (loading) {
        return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator /></View>;
    }

    if (!session) return <Redirect href="/login" />;
    return <Redirect href="/(tabs)/home" />;
}
