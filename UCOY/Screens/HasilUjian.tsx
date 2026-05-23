import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';

import { ChevronLeft } from 'lucide-react-native';
import { AnimatedCircularProgress } from 'react-native-circular-progress';

export default function HasilUjian({
  navigation,
  route,
}: any) {
  const { nilai, ujian, kelas } =
    route.params;

  const getPredikat = () => {
  if (nilai >= 90) return 'A';

  if (nilai >= 80) return 'B';

  if (nilai >= 70) return 'C';

  if (nilai > 0) return 'D';

  return 'F';
};
  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.back}
         onPress={() =>
            navigation.reset({
                index: 0,
                routes: [
                {
                    name: 'Siswa',
                },
                ],
            })
            }
        >
          <ChevronLeft size={30} color="#fff" />
        </TouchableOpacity>

        <Image
          source={require('./tulis.png')}
          style={styles.bg}
        />

        <Text style={styles.title}>
          Hasil Ujian
        </Text>

        <Text style={styles.subtitle}>
          Berikut merupakan hasil ujian:
        </Text>
      </View>

      {/* NILAI */}

      <View style={styles.nilaiCard}>
        <View style={styles.circleBox}>
          <Text style={styles.circleTitle}>
            Nilai
          </Text>

          <AnimatedCircularProgress
            size={120}
            width={10}
            fill={nilai}
            tintColor="#B8E61B"
            backgroundColor="#E8F2C7"
            rotation={0}
            lineCap="round"
          >
            {() => (
              <Text style={styles.nilai}>
                {nilai}
              </Text>
            )}
          </AnimatedCircularProgress>
        </View>

        <View style={styles.circleBox}>
          <Text style={styles.circleTitle}>
            Predikat
          </Text>

          <AnimatedCircularProgress
            size={120}
            width={10}
            fill={nilai}
            tintColor="#FF7A00"
            backgroundColor="#FFE6CC"
            rotation={0}
            lineCap="round"
          >
            {() => (
              <Text style={styles.nilai}>
                {getPredikat()}
              </Text>
            )}
          </AnimatedCircularProgress>
        </View>
      </View>

      {/* DETAIL */}

      <View style={styles.detailCard}>
        <Text style={styles.detailText}>
          Pelajaran : {ujian.judul}
        </Text>

        <Text style={styles.detailText}>
          Hari : {ujian.tanggal}
        </Text>

        <Text style={styles.detailText}>
          Waktu : {ujian.waktu}
        </Text>
      </View>

      {/* CATATAN */}

      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>
          Catatan:
        </Text>

        <Text style={styles.noteText}>
          Tetap semangat belajar 🔥
        </Text>
      </View>

      {/* GURU */}

      <View style={styles.guruCard}>
        <Text style={styles.guru}>
          Guru
        </Text>

        <Text style={styles.guruNama}>
          {ujian?.guru?.nama ||
            'Guru'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
    paddingBottom: 40,
  },

  header: {
    backgroundColor: '#241FAF',
    height: 320,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    paddingHorizontal: 20,
  },

  back: {
    marginTop: 50,
  },

  bg: {
    width: 200,
    height: 200,
    position: 'absolute',
    alignSelf: 'center',
    opacity: 0.1,
    top: 30,
  },

  title: {
    marginTop: 10,
    color: '#fff',
    fontSize: 42,
    fontWeight: '700',
    textAlign: 'center',
  },

  subtitle: {
    marginTop: 24,
    color: '#fff',
    fontSize: 18,
    lineHeight: 28,
  },

  nilaiCard: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    marginHorizontal: 20,
    marginTop: -80,
    borderRadius: 28,
    paddingVertical: 24,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  circleBox: {
    alignItems: 'center',
  },

  circleTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 14,
  },

  circleGreen: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 10,
    borderColor: '#B8E61B',
    justifyContent: 'center',
    alignItems: 'center',
  },

  circleOrange: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 10,
    borderColor: '#FF7A00',
    justifyContent: 'center',
    alignItems: 'center',
  },

  nilai: {
    fontSize: 38,
    fontWeight: '700',
  },

  detailCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
  },

  detailText: {
    fontSize: 18,
    marginBottom: 12,
    color: '#222',
  },

  noteCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
  },

  noteTitle: {
    color: '#241FAF',
    fontSize: 24,
    fontWeight: '700',
  },

  noteText: {
    marginTop: 8,
    fontSize: 18,
  },

  guruCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
  },

  guru: {
    fontSize: 20,
    color: '#222',
  },

  guruNama: {
    marginTop: 8,
    color: '#241FAF',
    fontSize: 24,
    fontWeight: '700',
  },
});