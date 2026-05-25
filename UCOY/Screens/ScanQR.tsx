import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';

import { ChevronLeft } from 'lucide-react-native';

export default function ScanQR({
  navigation,
}: any) {

  const device =
    useCameraDevice('back');

  const {
    hasPermission,
    requestPermission,
  } = useCameraPermission();

  const [scanned, setScanned] =
    useState(false);

  // ======================
  // REQUEST PERMISSION
  // ======================

  useEffect(() => {

    requestPermission();

  }, []);

  // ======================
  // QR SCANNER
  // ======================

  const codeScanner =
    useCodeScanner({
      codeTypes: ['qr'],

      onCodeScanned: codes => {

        if (scanned) return;

        const value =
          codes[0]?.value;

        if (value) {

          setScanned(true);

          navigation.navigate(
            'Siswa',
            {
              kodeQR: value,
            },
          );
        }
      },
    });

  // ======================
  // LOADING CAMERA
  // ======================

  if (!device || !hasPermission) {
    return (
      <View style={styles.center}>
        <Text>
          Kamera belum diizinkan
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* CAMERA */}

      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        codeScanner={codeScanner}
      />

      {/* HEADER */}

      <View style={styles.header}>

        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
        >
          <ChevronLeft
            size={32}
            color="#fff"
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          Scan QR
        </Text>

        <View style={{ width: 32 }} />

      </View>

      {/* OVERLAY */}

      <View style={styles.overlay}>

        <View style={styles.scanBox} />

        <Text style={styles.scanText}>
          Arahkan kamera ke QR Guru
        </Text>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    position: 'absolute',

    top: 55,
    left: 20,
    right: 20,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    zIndex: 10,
  },

  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },

  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  scanBox: {
    width: 260,
    height: 260,

    borderWidth: 4,
    borderColor: '#C8F031',

    borderRadius: 24,
  },

  scanText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',

    marginTop: 20,
  },

});