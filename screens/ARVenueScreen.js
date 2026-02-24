import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { ViroARSceneNavigator } from '@viro-community/react-viro';
// ... other imports

export default function VenueScanner({ route, navigation }) {
    const [initialized, setInitialized] = useState(false);

    // Give the native bridge 500ms to wake up
    useEffect(() => {
        const timer = setTimeout(() => {
            setInitialized(true);
        }, 500);
        return () => clearTimeout(timer);
    }, []);

    if (!initialized) {
        return (
            <View style={tw`flex-1 bg-black items-center justify-center`}>
                <ActivityIndicator size="large" color="#2DD4BF" />
                <CustomText style={tw`text-white mt-4`}>Initializing AR Engine...</CustomText>
            </View>
        );
    }

    return (
        <View style={tw`flex-1 bg-black`}>
            <ViroARSceneNavigator
                initialScene={{ scene: ScanScene }}
                style={tw`flex-1`}
            />
            {/* UI Overlays here */}
        </View>
    );
}