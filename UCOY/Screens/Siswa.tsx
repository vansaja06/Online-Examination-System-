import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Footersiswa from '../Components/Footersiswa';
import Orientation from 'react-native-orientation-locker';

import { Bell, ScanLine, BookOpen } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const normalizeEmail = (email: any) => {
  return email?.toString().trim().toLowerCase() || '';
};

const getProfileKey = (userData: any) => {
  const email = normalizeEmail(userData?.email);

  return `profile_siswa_${email}`;
};

const getAvatarKey = (userData: any) => {
  const email = normalizeEmail(userData?.email);

  return `avatar_siswa_${email}`;
};

export default function Siswa({ navigation, route }: any) {
  const [kodeKelas, setKodeKelas] = useState('');
  const [kelasSaya, setKelasSaya] = useState<any[]>([]);
  const [activeBanner, setActiveBanner] = useState(0);
  const [nama, setNama] = useState('');
  const [avatar, setAvatar] = useState('');
  const [user, setUser] = useState<any>(null);

  const [hari, setHari] = useState('');

  const [tanggal, setTanggal] = useState('');

  const [bulanTahun, setBulanTahun] = useState('');

  const [totalUjian, setTotalUjian] = useState(0);

  const [ujianSelesai, setUjianSelesai] = useState(0);

  const [ujianBelumSelesai, setUjianBelumSelesai] = useState(0);

  const [kelasProfile, setKelasProfile] = useState('');
  const [jurusanProfile, setJurusanProfile] = useState('');

  useEffect(() => {
    const focusListener = navigation.addListener('focus', () => {
      Orientation.lockToPortrait();
    });

    const blurListener = navigation.addListener('blur', () => {
      Orientation.unlockAllOrientations();
    });

    return () => {
      if (focusListener) {
        focusListener();
      }

      if (blurListener) {
        blurListener();
      }

      Orientation.unlockAllOrientations();
    };
  }, [navigation]);

  const [loadingKelas, setLoadingKelas] = useState(false);
  // =========================
  // LOAD KELAS
  // =========================
  const loadKelas = async () => {
    if (loadingKelas) return;

    setLoadingKelas(true);

    try {
      const userData = await AsyncStorage.getItem('user');

      console.log('USER DATA:', userData);

      const user = userData ? JSON.parse(userData) : null;

      setUser(user);

      if (!user) return;

      const res = await fetch(
        `http://localhost:5000/api/class/siswa/${user._id}`,
      );

      const list = await res.json();

      console.log('PARSED USER:', user);

      // =========================
      // FIX NAMA + AVATAR TETAP TERSIMPAN SETELAH LOGOUT
      // =========================
      const savedProfileData = await AsyncStorage.getItem(getProfileKey(user));
      const savedProfile = savedProfileData ? JSON.parse(savedProfileData) : {};

      const savedAvatar = await AsyncStorage.getItem(getAvatarKey(user));

      const finalNama = savedProfile.nama || user.nama || 'Siswa';

      const finalAvatar =
        savedAvatar || savedProfile.avatar || user.avatar || '';

      const finalKelas = savedProfile.kelas || user.kelas || '';
      const finalJurusan = savedProfile.jurusan || user.jurusan || '';

      setNama(finalNama);
      setAvatar(finalAvatar);

      setKelasProfile(finalKelas);
      setJurusanProfile(finalJurusan);

      await AsyncStorage.setItem(
        'user',
        JSON.stringify({
          ...user,
          ...savedProfile,
          nama: finalNama,
          avatar: finalAvatar,
          kelas: finalKelas,
          jurusan: finalJurusan,
        }),
      );

      console.log('LIST FINAL:', list);

      // 🔥 LOAD STATISTIK
      await loadStatistik(list, user._id);

      setKelasSaya(list);
    } catch (err) {
      console.log('ERROR LOAD KELAS:', err);
    } finally {
      setLoadingKelas(false);
    }
  };

  // ======================
  // LOAD STATISTIK
  // ======================

  const loadStatistik = async (kelasList: any[], userId: string) => {
    try {
      let semuaUjian = 0;

      // ======================
      // HISTORY SEKALI SAJA
      // ======================

      const resHistory = await fetch(
        `http://localhost:5000/api/history/siswa/${userId}`,
      );

      const historyData = await resHistory.json();

      const semuaSelesai = historyData.length;

      // ======================
      // LOOP UJIAN
      // ======================

      for (const kelas of kelasList) {
        const resUjian = await fetch(
          `http://localhost:5000/api/exam/kelas/${kelas._id}`,
        );

        const ujianData = await resUjian.json();

        semuaUjian += ujianData.length;
      }

      setTotalUjian(semuaUjian);

      setUjianSelesai(semuaSelesai);

      const belumSelesai = semuaUjian - semuaSelesai;

      setUjianBelumSelesai(belumSelesai > 0 ? belumSelesai : 0);
    } catch (err) {
      console.log(err);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadKelas();

      const now = new Date();

      setHari(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          timeZone: 'Asia/Jakarta',
        }),
      );

      setTanggal(
        now.toLocaleDateString('id-ID', {
          day: 'numeric',
          timeZone: 'Asia/Jakarta',
        }),
      );

      setBulanTahun(
        now.toLocaleDateString('id-ID', {
          month: 'long',
          year: 'numeric',
          timeZone: 'Asia/Jakarta',
        }),
      );

      return () => {};
    }, []),
  );

  useEffect(() => {
    if (route.params?.kodeQR) {
      handleJoinKelas(route.params.kodeQR);
    }
  }, [route.params?.kodeQR]);

  const handleJoinKelas = async (kodeParam?: string) => {
    const kodeFinal = kodeParam || kodeKelas;

    if (!kodeFinal) {
      Alert.alert('Masukkan kode kelas');
      return;
    }

    try {
      const userData = await AsyncStorage.getItem('user');
      const user = JSON.parse(userData || '{}');

      console.log('USER:', user);
      console.log('KODE:', kodeFinal);

      const res = await fetch('http://localhost:5000/api/class/join-class', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          kode: kodeFinal.toUpperCase(),
          userId: user._id,
          nama: user.nama,
        }),
      });

      const data = await res.json();

      console.log('RESPONSE:', data);

      if (!res.ok) {
        Alert.alert('Error', data.message || 'Gagal join kelas');
        return;
      }

      console.log('DATA BACKEND:', data);

      if (!res.ok) {
        Alert.alert(data.message || 'Gagal join');
        return;
      }

      const kelasBaru = data.kelas;

      console.log('KELAS BARU:', kelasBaru);

      if (!kelasBaru) {
        Alert.alert('kelasBaru undefined');
        return;
      }

      await loadKelas();

      Alert.alert('Berhasil join kelas');
    } catch (err) {
      console.log(err);
      Alert.alert('Server error');
    }
  };

  // =========================
  // BANNER DATA
  // =========================
  const banners = [
    {
      title: 'Jujur itu kunci!',
      desc: 'Kalau kamu memaksa buka pintu dengan\ncurang, siap-siap patah di tengah jalan.',
    },
    {
      title: 'Belajar lebih tenang',
      desc: 'Fokus pada kemampuanmu sendiri dan\nkerjakan ujian dengan percaya diri.',
    },
    {
      title: 'Masa depan dimulai hari ini',
      desc: 'Setiap soal yang kamu kerjakan adalah\nlangkah menuju impianmu.',
    },
    {
      title: 'Percaya diri!',
      desc: 'Kerjakan ujian dengan tenang dan\npercaya pada kemampuanmu sendiri.',
    },
    {
      title: 'Usaha tidak bohong!',
      desc: 'Nilai terbaik datang dari proses\nbelajar yang kamu lakukan sendiri.',
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2B22B6" />

      {/* ================= HEADER ================= */}

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.profileSection}>
            <View style={styles.profileWrapper}>
              <Image
                source={avatar ? { uri: avatar } : require('./profile.png')}
                style={styles.profileImage}
                resizeMode="cover"
              />
            </View>

            <View>
              <Text style={styles.namaSiswa}>Halo, {nama} ✌️</Text>

              <Text style={styles.subGreeting}>Siap untuk Ujian?</Text>
            </View>
          </View>

          {/* ICON BELL */}

          <TouchableOpacity style={styles.bellButton}>
            <Bell size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ================= CARD DATE ================= */}

      <View style={styles.dateCard}>
        <View style={styles.dateLeft}>
          <Text style={styles.dateNumber}>{tanggal}</Text>

          <View>
            <Text style={styles.dayText}>{hari}</Text>

            <Text style={styles.monthText}>{bulanTahun}</Text>
          </View>
        </View>

        <View style={styles.dateRight}>
          <Text style={styles.scheduleNumber}>
            {ujianBelumSelesai > 0 ? ujianBelumSelesai : 0}
          </Text>

          <Text style={styles.scheduleText}>
            {ujianBelumSelesai > 0 ? 'Ada ujian' : 'Belum ada ujian'}
          </Text>
        </View>

        <View style={styles.bottomStats}>
          <View style={styles.statItem}>
            <Text style={styles.fireEmoji}>🔥</Text>

            <Text style={styles.statText}>{ujianSelesai} Ujian Selesai</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={styles.fireEmoji}>🔥</Text>

            <Text style={styles.statText}>
              {ujianBelumSelesai > 0 ? ujianBelumSelesai : 0} Ujian Belum
              Selesai
            </Text>
          </View>
        </View>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 120,
        }}
      >
        {/* ================= INPUT ================= */}

        <View style={styles.joinWrapper}>
          <View style={styles.joinContainer}>
            <TextInput
              placeholder="Masukkan kode gabung kelas"
              placeholderTextColor="#B7B7B7"
              value={kodeKelas}
              onChangeText={setKodeKelas}
              style={styles.input}
            />

            <TouchableOpacity
              style={styles.scanButton}
              onPress={() => navigation.navigate('ScanQR')}
            >
              <ScanLine size={19} color="#5145CD" />
            </TouchableOpacity>
          </View>

          {/* BUTTON */}
          <TouchableOpacity
            style={styles.joinButton}
            activeOpacity={0.85}
            onPress={() => handleJoinKelas()}
          >
            <Text style={styles.joinButtonText}>Gabung Kelas</Text>
          </TouchableOpacity>
        </View>

        {/* ================= INFO ================= */}

        <View style={styles.infoContainer}>
          <Text style={styles.infoLabel}>Kamu duduk di :</Text>

          <View
            style={[
              styles.infoBadge,
              kelasProfile ? styles.infoBadgeFilled : styles.infoBadgeEmpty,
            ]}
          >
            <Text
              style={[
                styles.infoBadgeText,
                kelasProfile
                  ? styles.infoBadgeTextFilled
                  : styles.infoBadgeTextEmpty,
              ]}
            >
              {kelasProfile ? `Kelas ${kelasProfile}` : 'Data Kosong'}
            </Text>
          </View>

          <View
            style={[
              styles.infoBadge,
              jurusanProfile ? styles.infoBadgeFilled : styles.infoBadgeEmpty,
            ]}
          >
            <Text
              style={[
                styles.infoBadgeText,
                jurusanProfile
                  ? styles.infoBadgeTextFilled
                  : styles.infoBadgeTextEmpty,
              ]}
            >
              {jurusanProfile ? `Jurusan ${jurusanProfile}` : 'Data Kosong'}
            </Text>
          </View>
        </View>

        {/* ================= BANNER ================= */}

        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          decelerationRate="fast"
          style={styles.bannerScroll}
          onMomentumScrollEnd={event => {
            const slide = Math.round(event.nativeEvent.contentOffset.x / width);
            setActiveBanner(slide);
          }}
        >
          {banners.map((item, index) => (
            <View key={index} style={styles.bannerPage}>
              <View style={styles.banner}>
                <Image
                  source={require('./carousel.png')}
                  style={styles.bannerOverlay}
                  resizeMode="stretch"
                />

                <Text style={styles.bannerTitle} allowFontScaling={false}>
                  {item.title}
                </Text>

                <Text style={styles.bannerDesc} allowFontScaling={false}>
                  {item.desc}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.dotContainer}>
          {banners.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, activeBanner === index && styles.activeDot]}
            />
          ))}
        </View>

        {/* ================= KELAS ================= */}

        {kelasSaya.length > 0 ? (
          kelasSaya.map((kelas, index) => (
            <View key={kelas._id} style={styles.classContainer}>
              <View style={styles.classCardHorizontal}>
                {/* LEFT */}
                <View style={styles.classLeft}>
                  {/* ICON */}
                  <View style={styles.iconWrapper}>
                    <Image
                      source={require('./1234.png')}
                      style={styles.classImage}
                      resizeMode="contain"
                    />
                  </View>

                  {/* INFO */}
                  <View style={styles.classInfo}>
                    <Text style={styles.classTitle}>{kelas.mapel}</Text>

                    <Text style={styles.classSubtitle}>
                      Kelas {kelas.namaKelas}
                    </Text>
                  </View>
                </View>

                {/* BUTTON */}
                <TouchableOpacity
                  style={styles.enterButton}
                  onPress={() =>
                    navigation.navigate('KelasSiswa', {
                      kelas,
                      user,
                    })
                  }
                >
                  <Text style={styles.enterText}>Masuk Kelas</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <BookOpen size={22} color="#5145CD" strokeWidth={2.2} />
            </View>

            <Text style={styles.emptyTitle}>Belum Ada Kelas</Text>

            <Text style={styles.emptyDesc}>
              Gabung kelas pertama dengan memasukan kode{'\n'}
              atau memindai kode untuk mengikuti ujian.
            </Text>
          </View>
        )}

        {/* ================= LANGKAH MEMULAI ================= */}
        {kelasSaya.length === 0 && (
          <View style={styles.startContainer}>
            <Text style={styles.startTitle}>
              Langkah Memulai <Text style={{ color: '#FF3B30' }}>!</Text>
            </Text>

            {/* STEP 1 */}

            <View style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.stepHeading}>Masukkan kode</Text>

                <Text style={styles.stepDesc}>
                  Pada beranda terdapat bagian masukkan kode . Isi bagian
                  tersebut dengan kode yang dibagikan oleh guru Anda.
                </Text>

                <TouchableOpacity activeOpacity={0.8}>
                  <Text style={styles.stepLink}>Masukkan kode →</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* STEP 2 */}

            <View style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.stepHeading}>Lihat Kelas</Text>

                <Text style={styles.stepDesc}>
                  Setelah mengisi kode, Anda berhasil masuk ke kelas yang telah
                  dibuat oleh guru Anda.
                </Text>
              </View>
            </View>

            {/* STEP 3 */}

            <View style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.stepHeading}>Kerjakan Ujian</Text>

                <Text style={styles.stepDesc}>
                  Lihat Ujian yang tersedia dan kerjakan.
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <Footersiswa activeTab="home" user={user} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },

  // ================= LANGKAH MEMULAI =================

  startContainer: {
    marginTop: 24,
    paddingHorizontal: 16,
    marginBottom: 20,
  },

  startTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#111',
    marginBottom: 16,
  },

  stepCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.03,
    shadowRadius: 6,

    elevation: 2,
  },

  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  stepNumberText: {
    color: '#2B22B6',
    fontSize: 17,
    fontWeight: '700',
  },

  stepHeading: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111',
    marginBottom: 6,
  },

  stepDesc: {
    fontSize: 13,
    color: '#6F6F6F',
    lineHeight: 20,
    fontWeight: '500',
  },

  stepLink: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#2B22B6',
  },

  // ================= HEADER =================

  header: {
    backgroundColor: '#1D1A9B',
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 82,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  profileWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 0,
    borderColor: '#fff',
  },

  profileImage: {
    width: '100%',
    height: '100%',
  },

  subGreeting: {
    color: '#DAD8FF',
    fontSize: 11,
    marginTop: 1,
    fontWeight: '500',
  },

  bellButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ================= DATE CARD =================

  dateCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: -52,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,

    elevation: 3,
    zIndex: 10,
  },

  dateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dateNumber: {
    fontSize: 44,
    fontWeight: '700',
    color: '#111',
    marginRight: 10,
    lineHeight: 48,
  },

  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
  },

  monthText: {
    color: '#A1A1A1',
    fontSize: 12,
    marginTop: 1,
    fontWeight: '500',
  },

  dateRight: {
    position: 'absolute',
    right: 18,
    top: 18,
    alignItems: 'center',
  },

  scheduleNumber: {
    fontSize: 23,
    fontWeight: '700',
    color: '#111',
  },

  scheduleText: {
    color: '#9C9C9C',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },

  bottomStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },

  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  fireEmoji: {
    fontSize: 12,
    marginRight: 5,
  },

  statText: {
    color: '#8E8E8E',
    fontSize: 11,
    fontWeight: '500',
  },

  // ================= JOIN =================

  joinWrapper: {
    marginHorizontal: 16,
    marginTop: 14,
  },

  joinContainer: {
    backgroundColor: '#fff',
    borderRadius: 18,
    height: 56,
    paddingLeft: 16,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,

    elevation: 2,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: '#111',
    fontWeight: '500',
  },

  scanButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#ECE9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  joinButton: {
    backgroundColor: '#2B22B6',
    marginTop: 12,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },

  joinButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  // ================= INFO =================

  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingHorizontal: 16,
  },

  infoLabel: {
    fontSize: 16,
    color: '#5A5A63',
    marginRight: 10,
    fontWeight: '500',
  },

  infoBadge: {
    minWidth: 112,
    height: 40,
    borderRadius: 14,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },

  infoBadgeText: {
    fontWeight: '800',
    fontSize: 13,
  },

  infoBadgeTextEmpty: {
    color: '#FFFFFF',
  },

  infoBadgeTextFilled: {
    color: '#1D1A9B',
    fontSize: 13,
  },

  infoBadgeEmpty: {
    backgroundColor: '#E1E1E1',
  },

  infoBadgeFilled: {
    backgroundColor: 'rgba(29, 26, 155, 0.15)',
  },

  bannerScroll: {
    marginTop: 18,
  },

  bannerPage: {
    width: width,
    alignItems: 'center',
  },

  banner: {
    width: width - 32,
    height: 147,
    backgroundColor: '#2620A8',
    borderRadius: 24,
    overflow: 'hidden',
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  bannerImage: {
    borderRadius: 24,
  },

  bannerOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '115%',
    height: '122%',
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '800',
    marginBottom: 16,
    zIndex: 2,
  },

  bannerDesc: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
    zIndex: 2,
  },

  dotContainer: {
    marginTop: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(29, 26, 155, 0.18)',
    marginHorizontal: 4,
  },

  activeDot: {
    width: 28,
    backgroundColor: '#FFD33D',
  },

  // ================= EMPTY =================

  emptyCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 22,
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,

    elevation: 2,
    marginBottom: 20,
  },

  emptyIcon: {
    width: 53,
    height: 53,
    borderRadius: 27,
    backgroundColor: '#ECE9FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    marginBottom: 6,
  },

  emptyDesc: {
    textAlign: 'center',
    color: '#000',
    lineHeight: 20,
    fontSize: 14,
    fontWeight: '400',
  },

  // ================= CLASS CARD =================

  classContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 10,
    marginBottom: 12,
  },

  classCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 22,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,

    elevation: 2,
  },

  classCardHorizontal: {
    backgroundColor: '#2B22B6',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 14,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  classLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  iconWrapper: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  classImage: {
    width: 40,
    height: 40,
  },

  classInfo: {
    flex: 1,
  },

  classIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#ECE9FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },

  classTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },

  classSubtitle: {
    fontSize: 11,
    color: '#D7D5FF',
    marginTop: 2,
  },

  enterButton: {
    backgroundColor: '#C8F031',
    paddingHorizontal: 16,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  enterText: {
    color: '#2B22B6',
    fontWeight: '700',
    fontSize: 11,
  },

  namaSiswa: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 2,
  },
});
