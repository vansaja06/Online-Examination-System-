import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
  Image,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { X, Timer } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function KerjakanUjian({ navigation, route }: any) {
  const { ujian, kelas, user } = route.params;

  const [current, setCurrent] = useState(0);

  const [jawaban, setJawaban] = useState<any>({});

  const [timer, setTimer] = useState(ujian.durasi * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev: number) => {
        if (prev <= 1) {
          clearInterval(interval);

          selesaiUjian();

          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const menit = Math.floor(timer / 60);

  const detik = timer % 60;

  const soalSekarang = ujian.soal[current];

  const pilihJawaban = (indexPilihan: number) => {
    const updated = {
      ...jawaban,
      [current]: indexPilihan,
    };

    setJawaban(updated);
  };

  const selesaiUjian = async () => {
    let benar = 0;

    ujian.soal.forEach((item: any, index: number) => {
      if (jawaban[index] === item.jawabanBenar) {
        benar++;
      }
    });

    const nilai = Math.round((benar / ujian.soal.length) * 100);

    // =========================
    // PREDIKAT
    // =========================
    const predikat =
      nilai >= 90
        ? 'A'
        : nilai >= 80
        ? 'B'
        : nilai >= 70
        ? 'C'
        : nilai > 0
        ? 'D'
        : 'F';

    try {
      // =========================
      // SAVE HISTORY
      // =========================
      await fetch('http://localhost:5000/api/history/save', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          // ID SISWA LOGIN
          siswa: user._id,

          // ID KELAS
          kelas: kelas._id,

          // ID UJIAN
          ujianId: ujian._id,

          judulUjian: ujian.judul,

          mapel: ujian.mapel,

          guru: ujian?.guru?.nama,

          nilai,

          predikat,

          tanggal: ujian.tanggal,

          waktu: ujian.waktu,
        }),
      });
    } catch (err) {
      console.log('ERROR SAVE HISTORY:', err);
    }

    // =========================
    // PINDAH KE HASIL
    // =========================
    navigation.replace('HasilUjian', {
      nilai,
      benar,
      total: ujian.soal.length,
      ujian,
      kelas,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* HEADER */}

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              'Keluar Ujian',
              'Jika keluar dari ujian, waktu dan semua jawaban akan direset. Yakin ingin keluar?',
              [
                {
                  text: 'Batal',
                  style: 'cancel',
                },
                {
                  text: 'Ya, Keluar',
                  style: 'destructive',
                  onPress: () => {
                    navigation.goBack();
                  },
                },
              ],
            );
          }}
        >
          <X size={32} color="#000" />
        </TouchableOpacity>

        <Text style={styles.title}>Soal Ujian</Text>

        <View style={styles.timerBox}>
          <Timer size={18} color="#fff" />

          <Text style={styles.timerText}>
            {menit}:{detik < 10 ? `0${detik}` : detik}
          </Text>
        </View>
      </View>

      {/* NOMOR */}

      <View style={styles.nomorWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {ujian.soal.map((_: any, index: number) => {
            const sudahJawab = jawaban[index] !== undefined;

            return (
              <TouchableOpacity
                key={index}
                onPress={() => setCurrent(index)}
                style={[
                  styles.numberCircle,

                  current === index && styles.numberCircleActive,

                  sudahJawab && {
                    backgroundColor: '#B7E117',
                    borderColor: '#B7E117',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.numberText,

                    (current === index || sudahJawab) && {
                      color: '#fff',
                    },
                  ]}
                >
                  {String(index + 1).padStart(2, '0')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.line} />
      </View>

      {/* SOAL */}
      {/* SOAL */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 140,
        }}
      >
        <Text style={styles.question}>{soalSekarang.pertanyaan}</Text>

        {soalSekarang.gambar ? (
          <Image
            source={{
              uri: soalSekarang.gambar,
            }}
            style={{
              width: '100%',
              height: 220,
              borderRadius: 20,
              marginTop: 20,
            }}
            resizeMode="cover"
          />
        ) : null}

        {/* PILIHAN */}

        {soalSekarang.pilihan.map((item: string, index: number) => {
          const selected = jawaban[current] === index;

          return (
            <TouchableOpacity
              key={index}
              style={[styles.option, selected && styles.selected]}
              onPress={() => pilihJawaban(index)}
            >
              <Text
                style={[
                  styles.optionText,
                  selected && {
                    color: '#fff',
                  },
                ]}
              >
                {String.fromCharCode(65 + index)}. {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* BUTTON */}

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.prevButton}
          disabled={current === 0}
          onPress={() => setCurrent(current - 1)}
        >
          <Text style={styles.prevText}>Sebelumnya</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.nextButton}
          onPress={() => {
            // NEXT SOAL
            if (current < ujian.soal.length - 1) {
              setCurrent(current + 1);
            } else {
              const belumJawab = ujian.soal.some(
                (_: any, index: number) => jawaban[index] === undefined,
              );

              if (belumJawab) {
                Alert.alert(
                  'Jawaban Belum Lengkap',
                  'Silakan jawab semua soal terlebih dahulu.',
                );

                return;
              }

              Alert.alert('Kirim Jawaban', 'Yakin ingin mengirim jawaban?', [
                {
                  text: 'Batal',
                  style: 'cancel',
                },

                {
                  text: 'Ya, Kirim',
                  onPress: () => {
                    selesaiUjian();
                  },
                },
              ]);
            }
          }}
        >
          <Text style={styles.nextText}>
            {current === ujian.soal.length - 1 ? 'Kirim' : 'Selanjutnya'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  header: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerSide: {
    width: 40,
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
  },

  timerBox: {
    backgroundColor: '#241FAF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 4,
    height: 44,
    borderRadius: 12,
  },

  timerText: {
    color: '#fff',
    marginLeft: 6,
    fontWeight: '700',
  },

  numberCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#DDD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  numberCircleActive: {
    backgroundColor: '#241FAF',
    borderColor: '#241FAF',
  },

  numberText: {
    color: '#888',
    fontWeight: '700',
  },

  question: {
    marginTop: 24,
    fontSize: width * 0.07,
    lineHeight: 42,
    color: '#111',
    fontWeight: '500',
  },

  option: {
    borderWidth: 1,
    borderColor: '#E7E1F8',
    borderRadius: 22,
    paddingVertical: height * 0.025,
    paddingHorizontal: 18,
    marginTop: 18,
  },

  selected: {
    backgroundColor: '#241FAF',
    borderColor: '#241FAF',
  },

  optionText: {
    fontSize: 17,
    color: '#111',
    fontWeight: '500',
  },

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    marginBottom: 42,
  },

  prevButton: {
    width: '38%',
    height: 58,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#B7E117',
    justifyContent: 'center',
    alignItems: 'center',
  },

  nextButton: {
    width: '56%',
    height: 58,
    borderRadius: 18,
    backgroundColor: '#B7E117',
    justifyContent: 'center',
    alignItems: 'center',
  },

  prevText: {
    color: '#B7E117',
    fontWeight: '700',
    fontSize: 18,
  },

  nextText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
  },

  nomorWrapper: {
    marginTop: 24,
  },

  line: {
    height: 1,
    backgroundColor: '#E7E1F8',
    marginTop: 16,
  },
});
