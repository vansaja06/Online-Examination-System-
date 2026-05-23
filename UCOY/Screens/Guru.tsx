import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
} from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import Footerguru from '../Components/Footerguru';
import { Dimensions } from 'react-native';
import {
  Users,
  BookOpen,
  Bell,
  Search
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Orientation from 'react-native-orientation-locker';
import { useEffect, useState } from 'react';

interface KelasType {
  _id: string;
  namaKelas: string;
  mapel: string;
  siswa: any[];
}

const { width } = Dimensions.get('window');
const HEADER_HEIGHT = 230;

export default function Guru({ navigation }: any) {
  const [nama, setNama] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [kelas, setKelas] = useState<KelasType[]>([]);
  const [searchText, setSearchText] = useState('');

  const filteredKelas = kelas.filter((item) => {
  const keyword = searchText.toLowerCase();

  return (
    item.namaKelas?.toLowerCase().includes(keyword) ||
    item.mapel?.toLowerCase().includes(keyword)
  );
});

useEffect(() => {
  const focusListener = navigation.addListener('focus', () => {
    Orientation.lockToPortrait();
  });

  const blurListener = navigation.addListener('blur', () => {
    Orientation.unlockAllOrientations();
  });

  return () => {
    focusListener();
    blurListener();
    Orientation.unlockAllOrientations();
  };
}, [navigation]);

  const loadKelas = async () => {
  try {
    const savedUser = await AsyncStorage.getItem("user");

    console.log("USER:", savedUser);

    const parsedUser = JSON.parse(savedUser || "{}");

    console.log("USER ID:", parsedUser._id);

    const response = await fetch(
      `http://localhost:5000/api/class/classes/${parsedUser._id}`
    );

    console.log("STATUS:", response.status);

    const data = await response.json();

    console.log("DATA:", data);

    setKelas(data);
  } catch (err) {
    console.log("Gagal load kelas:", err);
  }
};

  useEffect(() => {
  const loadData = async () => {
    const savedUser = await AsyncStorage.getItem("user");

    if (savedUser) {
      const parsed = JSON.parse(savedUser);

      setNama(parsed.nama);
      setUser(parsed);
    }

    await loadKelas();
  };

  const unsubscribe = navigation.addListener("focus", loadData);

  return unsubscribe;
}, [navigation]);

  const formbuatkelas = () => {
    navigation.navigate('formbuatkelas' as never);
  };

  

 const handleDeleteClass = async (id: string) => {
  Alert.alert('Hapus Kelas', 'Yakin ingin menghapus kelas ini?', [
    { text: 'Batal', style: 'cancel' },
    {
      text: 'Hapus',
      style: 'destructive',
      onPress: async () => {
        try {
          await fetch(
            `http://localhost:5000/api/class/delete-class/${id}`,
            {
              method: "DELETE",
            }
          );

          loadKelas();
        } catch (error) {
          console.log('Gagal hapus kelas:', error);
        }
      },
    },
  ]);
};
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#EEEEF3' }}>
     
        <View style={{ flex: 1, backgroundColor: '#EEEEF3' }}>
          

          {/* 🔵 DROPDOWN / MENU */}
          {showDropdown && (
            <TouchableOpacity
              style={styles.overlay}
              onPress={() => setShowDropdown(false)}
              activeOpacity={1}
            >
              <View style={styles.dropdown}>
                <TouchableOpacity

                 
                >
                 
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}

          {/* 🔵 HEADER BARU */}
          <TouchableOpacity
           
            style={styles.ellips}
          >
            <Bell color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerWrapper}>
            <View style={styles.curve1} />
            <View style={styles.curve} />

            <Svg height={HEADER_HEIGHT} width={width}>
              <Rect
                x="0"
                y="0"
                width={width}
                height={HEADER_HEIGHT}
                fill="#1D1A9B"
              />
            </Svg>

            <View style={styles.profileContainer}>
             <Image
                source={
                  user?.avatar
                    ? { uri: user.avatar }
                    : require("./profile.png")
                }
                style={styles.profileImage}
              />


              <View style={styles.textContainer}>
                <Text style={styles.welcomeText}>{nama}</Text>
                <Text style={styles.subWelcomeText}>Ayo Buat Soal !</Text>
              </View>
            </View>
          </View>

          {/* 🔵search BOX */}
          <View style={styles.statsContainer}>
            <View style={styles.searchBox}>
  <Search
    size={20}
    color="#888"
    style={styles.searchlogo}
    
  />

  <TextInput
    placeholder="Cari kelas mu..."
    placeholderTextColor="#888"
    style={styles.searchInput}
    value={searchText}
  onChangeText={setSearchText}
  />
</View>
            
             </View>

           

 <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
          {/* SECTION JIKA BELUM ADA KELAS */}
          {kelas.length === 0 && (
            <>

            
              <View style={styles.boxbuatsoal}>
                <View style={styles.icon}>
                  <Users size={32} color="#1D1A9B" strokeWidth={2.5} />
                </View>

                <Text style={styles.judul}>Belum Ada Kelas</Text>

                <Text style={styles.subtitle}>
                  Buat kelas pertama untuk memulai ujian dan membuat soal.
                </Text>

                <TouchableOpacity
                  style={styles.createBtn}
                  testID="formbuatkelas"
                  onPress={formbuatkelas}
                >
                  <Text style={styles.createBtnText}>+ Buat Kelas</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.anjay}>Langkah Memulai ❗</Text>

              <View style={styles.wrapper1}>
                <View style={styles.card}>
                  <View style={styles.circle}>
                    <Text style={styles.circleText}>1</Text>
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.title}>Buat Kelas</Text>
                    <Text style={styles.desc}>
                      Buat kelas baru dengan mengisi nama mata pelajaran,
                      tingkat kelas, dan informasi lainnya.
                    </Text>

                    <TouchableOpacity onPress={formbuatkelas}>
                      <Text style={styles.link}>Buat Kelas →</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={[styles.card, styles.activeCard]}>
                  <View style={styles.circle}>
                    <Text style={styles.circleText}>2</Text>
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.title}>Tambah Siswa</Text>
                    <Text style={styles.desc}>
                      Tambahkan siswa ke kelas dengan mengundang mereka atau
                      input manual data siswa.
                    </Text>
                  </View>
                </View>

                <View style={styles.card}>
                  <View style={styles.circle}>
                    <Text style={styles.circleText}>3</Text>
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.title}>Buat Soal Ujian</Text>
                    <Text style={styles.desc}>
                      Buat soal ujian pilihan ganda pada kelas.
                    </Text>
                  </View>
                </View>

                <View style={styles.card}>
                  <View style={styles.circle}>
                    <Text style={styles.circleText}>4</Text>
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.title}>Jadwalkan Ujian</Text>
                    <Text style={styles.desc}>
                      Atur jadwal dan durasi ujian, lalu publikasikan untuk siswa.
                    </Text>
                  </View>
                </View>

                <View style={styles.tipsBox}>
                  <Text style={styles.tipsTitle}>
                    Tips Membuat Ujian yang Baik 💡
                  </Text>

                  <Text style={styles.tipsItem}>
                    • Buat soal dengan tingkat kesulitan bervariasi
                  </Text>
                  <Text style={styles.tipsItem}>
                    • Pastikan instruksi soal jelas dan mudah dipahami
                  </Text>
                  <Text style={styles.tipsItem}>
                    • Atur waktu ujian sesuai jumlah dan kesulitan soal
                  </Text>
                  <Text style={styles.tipsItem}>
                    • Cek kembali kunci jawaban sebelum publikasi
                  </Text>
                </View>

                <View style={styles.helpBox}>
                  <BookOpen size={42} color="#2A34D9" />
                  <Text style={styles.helpTitle}>Butuh Bantuan?</Text>
                  <Text style={styles.helpDesc}>
                    Baca panduan lengkap cara menggunakan aplikasi
                  </Text>

                  <TouchableOpacity>
                    <Text style={styles.link}>Baca Panduan →</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {/* SECTION JIKA SUDAH ADA KELAS */}
          {kelas.length > 0 && (
            <>
              <Text style={[styles.anjay, { marginTop: 20 }]}>Kelas</Text>

              {filteredKelas.length === 0 && (
  <Text style={styles.emptySearchText}>
    Kelas tidak ditemukan
  </Text>
)}

             {filteredKelas.map((item, index) => (
                <View key={index} style={styles.classCard}>
                  <Image
                    source={require("./123.png")}
                    style={styles.numberImage}
                  />

                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={styles.mapelText}>
                      {item.mapel} Kelas {item.namaKelas}
                    </Text>
                    <Text style={styles.subText}>
                      {Array.isArray(item.siswa)
                        ? item.siswa.length
                        : 0}{' '}
                      Siswa
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.kelolaBtn}
                    onPress={() =>
                      navigation.navigate("DetailKelasGuru", { kelas: item })
                    }
                  >
                    <Text style={styles.kelolaText}>Kelola</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </>
          )}
        
      </ScrollView>

      <View style={styles.footerFixed}>
        <Footerguru activeTab="home" />
      </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

numberImage: {
  width: 40,
  height: 60,
  resizeMode: "contain",
},


  headerWrapper: {
  height: HEADER_HEIGHT,
  borderBottomLeftRadius: 40,
  borderBottomRightRadius: 40,
  overflow: 'hidden',
   backgroundColor: '#1D1A9B',
},

  classCard: {
  flexDirection: 'row',
  backgroundColor: '#D3D2FF',
  padding: 20,
  borderRadius: 16,
  marginHorizontal: 20,
  marginTop: 15,
  alignItems: 'center',
},

  mapelText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1D1A9B',
  },

  subText: {
    fontSize: 14,
    color: '#1D1A9B',
    opacity: 0.8,
    marginTop: 3,
  },

  kelolaBtn: {
    backgroundColor: '#1D1A9B',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 6,
  },

  kelolaText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },

  className: {
    fontSize: 16,
    fontWeight: '600',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 999,
  },

  dropdown: {
    position: 'absolute',
    top: 110,
    right: 20,
    backgroundColor: '#fff',
    paddingVertical: 5,
    width: 100,
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  

  ellips: {
    position: 'absolute',
    top: 80,
    right: 20,
    zIndex: 10,
  },

  wrapper1: {
    padding: 16,
   
  },

  card: {
    backgroundColor: '#F9f9f9',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    elevation:3,
  },

  activeCard: {},

  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E7F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  circleText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#2A34D9',
  },

  textBox: {
    flex: 1,
  },

  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#000',
  },

  desc: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },

  link: {
    marginTop: 8,
    color: '#2A34D9',
    fontWeight: '600',
  },

  /* TIPS */
  tipsBox: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 18,
    marginTop: 4,
    elevation:3,
  },

  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#000',
  },

  tipsItem: {
    fontSize: 13,
    marginBottom: 6,
    color: '#333',
  },

  /* HELP */
  helpBox: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    borderRadius: 18,
    marginTop: 16,
  },

  helpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 6,
  },

  helpDesc: {
    fontSize: 13,
    textAlign: 'center',
    color: '#555',
    marginBottom: 8,
  },

  footerFixed: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    zIndex: 10,
    elevation: 10,
  },

  anjay: {
    fontSize: 20,
    fontWeight: '500',
    color: '#000',
    marginLeft: 25,
    marginTop: 20,
  },

  createBtn: {
    backgroundColor: '#2A34D9',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },

  createBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },

  subtitle: {
    fontSize: 12,
    color: '#000',
    textAlign: 'center',
    marginBottom: 20,
  },

  judul: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 5,
  },

  icon: {
    backgroundColor: '#EDEAFF',
    padding: 20,
    borderRadius: 50,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  boxbuatsoal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },

  curve: {
    position: 'absolute',
    width: width * 1.9,
    height: width * 1.9,
    backgroundColor: '#2926AA',
    borderRadius: (width * 1.9) / 2,
    top: -width * 1.45,
    left: -width * 0.2,
    transform: [{ rotate: '28deg' }],
    zIndex: 1,
  },

  curve1: {
    position: 'absolute',
    width: width * 1.9,
    height: width * 1.9,
    backgroundColor: '#3431C1',
    borderRadius: (width * 1.9) / 2,
    top: -width * 1.65,
    left: -width * 0.1,
    transform: [{ rotate: '28deg' }],
    zIndex: 2,
  },

  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 90,
    marginLeft: 30,
    zIndex: 5,
    position: 'absolute',
  },

  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 50,
    backgroundColor: '#ccc',
    borderWidth: 3,
    borderColor: '#FFF',
  },

  textContainer: {
    marginLeft: 25,
  },

  welcomeText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },

  subWelcomeText: {
    color: '#D5D9FF',
    fontSize: 16,
    marginTop: 2,
    fontWeight: '500',
  },

 statsContainer: {
  backgroundColor: '#fff',
  marginHorizontal: 16,
  marginTop: -52,
  borderRadius: 22,

  paddingHorizontal: 18,
  paddingVertical: 14,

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

searchBox: {
  flexDirection: 'row',
  alignItems: 'center',

  backgroundColor: '#F7F8FC',

  height: 50,
  borderRadius: 16,

  paddingHorizontal: 14,

  borderWidth: 1,
  borderColor: '#ECEFFF',
},

searchlogo: {
  marginRight: 8,
},

searchInput: {
  flex: 1,
  fontSize: 15,
  color: '#000',
  paddingVertical: 0,
},

 emptySearchText: {
  textAlign: 'center',
  color: '#777',
  marginTop: 30,
  fontSize: 15,
  fontWeight: '500',
},
});
