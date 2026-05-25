import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import { ChevronLeft } from 'lucide-react-native';

export default function ScanQR({
  navigation,
}: any) {

  return (
    <View style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>

        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
        >
          <ChevronLeft
            size={30}
            color="#fff"
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          Scan QR
        </Text>

        <View style={{ width: 30 }} />

      </View>

      {/* CONTENT */}

      <View style={styles.content}>

        <View style={styles.scanBox} />

        <Text style={styles.text}>
          Scanner sementara dimatikan
        </Text>

        <Text style={styles.sub}>
          Gunakan kode kelas manual
        </Text>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  header: {
    marginTop: 55,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    paddingHorizontal: 20,
  },

  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },

  content: {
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

  text: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',

    marginTop: 30,
  },

  sub: {
    color: '#aaa',
    marginTop: 10,
  },

});