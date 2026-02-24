import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { 
  ViroARScene, 
  ViroARSceneNavigator, 
  ViroARPointCloud, 
  ViroText, 
  ViroTrackingStateConstants,
  ViroMaterials // Added for initialization fix
} from '@viro-community/react-viro';
import tw from 'twrnc';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import CustomText from '../components/CustomText';

// FIX: Explicitly create a material before the component renders.
// This forces the Viro Native Bridge to initialize.
ViroMaterials.createMaterials({
  initializationMaterial: {
    diffuseColor: '#FFFFFF',
  },
});

const ScanScene = () => {
  const [status, setStatus] = useState("Initializing AR...");

  const onTrackingUpdated = (state, reason) => {
    if (state === ViroTrackingStateConstants.TRACKING_NORMAL) {
      setStatus("Mapping... walk around");
    } else if (state === ViroTrackingStateConstants.TRACKING_UNAVAILABLE) {
      setStatus("Tracking lost. Move phone slowly.");
    }
  };

  return (
    <ViroARScene onTrackingUpdated={onTrackingUpdated}>
      <ViroARPointCloud
        dotSize={0.01}
        maxPoints={500}
        color="#00FF00"
      />
      <ViroText 
        text={status} 
        position={[0, 0, -1]} 
        style={styles.viroText} 
        scale={[0.5, 0.5, 0.5]}
      />
    </ViroARScene>
  );
};

export default function VenueScanner({ route, navigation }) {
  // Use optional chaining to prevent crash if route.params is undefined
  const venueId = route?.params?.venueId;
  const [isMounted, setIsMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Increased delay to 1500ms to ensure the "Older version of React" 
    // conflict doesn't trigger during the transition.
    const timer = setTimeout(() => {
      setIsMounted(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleFinishScan = async () => {
    if (!venueId || venueId === 'new') {
        Alert.alert("Warning", "Scan cannot be saved without a valid Venue ID.");
        navigation.goBack();
        return;
    }

    setIsSaving(true);
    const simulatedScanId = `ar_map_${Date.now()}`;

    try {
      await updateDoc(doc(db, 'venues', venueId), {
        modelUrl: simulatedScanId,
        hasAR: true,
        scanType: 'cloud_anchor',
        updatedAt: new Date()
      });
      
      Alert.alert("Scan Complete", "Venue layout saved to database.");
      navigation.goBack();
    } catch (e) {
      Alert.alert("Error", "Failed to save scan: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isMounted) {
    return (
      <View style={tw`flex-1 bg-black items-center justify-center`}>
        <ActivityIndicator size="large" color="#00686F" />
        <CustomText style={tw`text-white mt-4`}>Waking up AR Engine...</CustomText>
      </View>
    );
  }

  return (
    <View style={tw`flex-1 bg-black`}>
      <ViroARSceneNavigator
        initialScene={{ scene: ScanScene }}
        autofocus={true}
        style={tw`flex-1`}
      />
      
      <View style={tw`absolute bottom-10 left-0 right-0 items-center`}>
        <TouchableOpacity 
          onPress={handleFinishScan}
          disabled={isSaving}
          style={tw`bg-[#00686F] px-10 py-4 rounded-full shadow-lg flex-row items-center`}
        >
          {isSaving && <ActivityIndicator color="white" style={tw`mr-2`} />}
          <CustomText style={tw`text-white font-bold text-lg`}>
            {isSaving ? "Saving..." : "Finish & Save Scan"}
          </CustomText>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        onPress={() => navigation.goBack()}
        style={tw`absolute top-12 left-6 bg-black/50 p-2 rounded-full`}
      >
        <CustomText style={tw`text-white px-2`}>✕ Cancel</CustomText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  viroText: {
    fontFamily: 'Arial',
    fontSize: 30,
    color: '#ffffff',
    textAlignVertical: 'center',
    textAlign: 'center',  
  },
});