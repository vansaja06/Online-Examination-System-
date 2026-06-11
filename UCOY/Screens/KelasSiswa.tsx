import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  Image,
  ScrollView,
  Alert,
} from 'react-native';

import { ChevronLeft } from 'lucide-react-native';

export default function DetailKelas({ navigation, route }: any) {
  const { kelas, user } = route.params || {};

  const scrollRef = useRef<ScrollView>(null);

  const [currentX, setCurrentX] = useState(0);
  const [ujianList, setUjianList] = useState<any[]>([]);
  const [historySaya, setHistorySaya] = useState<any[]>([]);

  const judulKelas = `${kelas?.mapel || 'Matematika'} Kelas ${
    kelas?.namaKelas || '11'
  }`;

  const ujianBelumDikerjakan = ujianList.filter(ujian => {
    return !historySaya.some((h: any) => h.ujianId === ujian._id);
  });

  const loadUjian = async () => {
    try {
      console.log('KELAS ID:', kelas._id);

      const res = await fetch(
        `http://localhost:5000/api/exam/kelas/${kelas._id}`,
      );

      const data = await res.json();

      console.log('UJIAN DATA:', data);

      setUjianList(data);
    } catch (err) {
      console.log(err);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/history/siswa/${user._id}`,
      );

      const data = await res.json();

      console.log('HISTORY SISWA:', data);

      setHistorySaya(data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadUjian();

    loadHistory();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#241FAF" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 40,
        }}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Image
            source={require('./tulis.png')}
            style={styles.bgImage}
            resizeMode="contain"
          />

          <View style={styles.headerTop}>
            <TouchableOpacity
              style={styles.side}
              onPress={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Siswa');
                }
              }}
            >
              <ChevronLeft size={30} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{judulKelas}</Text>

            <View style={styles.side} />
          </View>

          {/* CARD SISWA LANGSUNG DI DALAM HEADER */}
          <View style={styles.studentWrapper}>
            <View style={styles.studentCard}>
              <TouchableOpacity
                onPress={() =>
                  scrollRef.current?.scrollTo({
                    x: currentX - 220,
                    animated: true,
                  })
                }
              >
                <Text style={styles.arrow}>‹</Text>
              </TouchableOpacity>

              <ScrollView
                horizontal
                ref={scrollRef}
                showsHorizontalScrollIndicator={false}
                onScroll={e => setCurrentX(e.nativeEvent.contentOffset.x)}
                scrollEventThrottle={16}
              >
                {kelas?.siswa?.map((item: any, index: number) => (
                  <View key={index} style={styles.studentItem}>
                    <Image
                      source={
                        item?.avatar
                          ? { uri: item.avatar }
                          : require('./profile.png')
                      }
                      style={styles.studentImage}
                    />

                    <Text style={styles.studentName} numberOfLines={2}>
                      {item.nama}
                    </Text>
                  </View>
                ))}
              </ScrollView>

              <TouchableOpacity
                onPress={() =>
                  scrollRef.current?.scrollTo({
                    x: currentX + 220,
                    animated: true,
                  })
                }
              >
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ================= UJIAN ================= */}

        {ujianBelumDikerjakan.length > 0 ? (
          <View style={styles.examContainer}>
            <View style={styles.examHeader}>
              <Text style={styles.examTitle}>Ujian</Text>
            </View>

            {ujianBelumDikerjakan.map((item: any, index: number) => {
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.examCard}
                  activeOpacity={0.85}
                >
                  {/* KIRI */}
                  <View style={styles.examLeft}>
                    <Image
                      source={require('./1234.png')}
                      style={styles.examLogo}
                      resizeMode="contain"
                    />
                  </View>

                  {/* TENGAH */}
                  <View style={styles.examCenter}>
                    <Text style={styles.examMapel}>{item.judul}</Text>

                    <Text style={styles.examSub}>{item.tanggal}</Text>
                  </View>

                  {/* KANAN */}
                  <View style={styles.examRight}>
                    <Text style={styles.examTime}>{item.waktu}</Text>

                    {item.ditutup ? (
                      <TouchableOpacity
                        style={[
                          styles.examButton,
                          {
                            backgroundColor: '#999',
                          },
                        ]}
                        onPress={() =>
                          Alert.alert(
                            'Ujian Ditutup',
                            'Ujian sudah ditutup oleh guru',
                          )
                        }
                      >
                        <Text style={styles.examButtonText}>Ditutup</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.examButton}
                        onPress={() =>
                          navigation.navigate('DetailUjianSiswa', {
                            ujian: item,
                            kelas,
                            user,
                          })
                        }
                      >
                        <Text style={styles.examButtonText}>Masuk Ujian</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : historySaya.length > 0 ? (
          <View style={styles.emptyExamContainer}>
            <Text style={styles.emptyExamBig}>
              Anda sudah menyelesaikan ujian
            </Text>

            <Text style={styles.emptyExamDesc}>
              Guru belum menambahkan ujian lagi
            </Text>
          </View>
        ) : (
          <View style={styles.emptyExamContainer}>
            <Text style={styles.emptyExamBig}>Belum Ada Ujian</Text>

            <Text style={styles.emptyExamDesc}>
              Guru belum menambahkan soal ujian
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F3F6',
  },

  header: {
    backgroundColor: '#241FAF',

    height: 200,

    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,

    overflow: 'visible',

    position: 'relative',

    elevation: 8,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',

    paddingTop:
      Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 12 : 20,

    paddingHorizontal: 16,
  },

  side: {
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',

    flex: 1,
    textAlign: 'center',

    marginTop: 8,
  },

  bgImage: {
    position: 'absolute',

    width: '100%',
    height: 220,

    alignSelf: 'center',

    top: 18,

    opacity: 0.12,
  },

  studentWrapper: {
    position: 'absolute',

    bottom: -52,

    width: '100%',
    alignItems: 'center',

    zIndex: 999,
  },

  studentCard: {
    backgroundColor: '#FAFAFA',

    width: '86%',

    borderRadius: 24,

    paddingVertical: 14,
    paddingHorizontal: 8,

    flexDirection: 'row',
    alignItems: 'center',

    elevation: 8,

    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    minHeight: 100,
  },

  studentItem: {
    width: 90,
    alignItems: 'center',
    marginHorizontal: 6,
  },

  studentImage: {
    width: 52,
    height: 52,
    borderRadius: 50,
    marginBottom: 6,
  },

  studentName: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },

  emptyStudent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },

  emptyStudentText: {
    fontSize: 15,
    color: '#888',
    fontWeight: '500',
  },

  examContainer: {
    backgroundColor: '#fff',

    marginHorizontal: 18,
    marginTop: 80,

    borderRadius: 26,

    padding: 16,

    minHeight: 260,

    elevation: 3,
  },

  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    marginBottom: 18,
  },

  examTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111',
  },

  arrow: {
    fontSize: 28,
    color: '#000',
    paddingHorizontal: 4,
  },

  emptyExamContainer: {
    marginTop: 95,

    justifyContent: 'center',
    alignItems: 'center',

    paddingHorizontal: 20,
  },

  emptyExamBig: {
    fontSize: 22,
    fontWeight: '700',
    color: '#222',
  },

  emptyExamDesc: {
    marginTop: 8,
    fontSize: 15,
    color: '#888',
  },

  examCard: {
    backgroundColor: '#241FAF',

    borderRadius: 18,

    paddingVertical: 12,
    paddingHorizontal: 12,

    flexDirection: 'row',
    alignItems: 'center',

    marginTop: 10,
  },

  examLeft: {
    marginRight: 10,
  },

  examLogo: {
    width: 46,
    height: 46,
  },

  examCenter: {
    flex: 1,
  },

  examMapel: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },

  examSub: {
    color: '#E6E4FF',
    marginTop: 3,
    fontSize: 11,
  },

  examRight: {
    alignItems: 'flex-end',
  },

  examTime: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },

  examButton: {
    backgroundColor: '#B8E61B',

    paddingHorizontal: 14,
    paddingVertical: 7,

    borderRadius: 8,

    minWidth: 95,
    alignItems: 'center',
  },

  examButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },

  emptyExam: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },

  emptyExamText: {
    color: '#888',
    fontSize: 16,
    fontWeight: '500',
  },
});
