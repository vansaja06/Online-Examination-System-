import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
  StatusBar,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import { ChevronLeft, Plus, Trash2 } from "lucide-react-native";
import { Animated } from "react-native";
import { useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import QRCode from "react-native-qrcode-svg";
import Orientation from 'react-native-orientation-locker';


export default function KelolaKelas({ navigation, route }: any) {
  const { kelas, ujianBaru } = route.params || {};

  const mapel = kelas?.mapel || "Mata Pelajaran";
  const tingkat = kelas?.namaKelas || "X";
  const kodeKelas = kelas?.kode || "-";
  const judulKelas = `${mapel} Kelas ${tingkat}`;
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
  const focusListener = navigation.addListener("focus", () => {
    Orientation.lockToPortrait();
  });

  const blurListener = navigation.addListener("blur", () => {
    Orientation.unlockAllOrientations();
  });

  return () => {
    focusListener();
    blurListener();
    Orientation.unlockAllOrientations();
  };
}, [navigation]);

  const [ujianList, setUjianList] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState("ujian");
  const translateX = useRef(new Animated.Value(0)).current;
  const [tabWidth, setTabWidth] = useState(0);

  const switchTab = (tab: "ujian" | "siswa") => {
    setActiveTab(tab);
    Animated.timing(translateX, {
      toValue: tab === "ujian" ? 0 : 1,
      duration: 250,
      useNativeDriver: false,
    }).start();
  };

  const sliderPosition = translateX.interpolate({
    inputRange: [0, 1],
    outputRange: [0, tabWidth / 2],
  });

  const salinKode = () => {
    Alert.alert("Kode tersalin", `Kode ${kodeKelas} telah disalin`);
  };

  const handleDeleteClass = () => {
  Alert.alert(
    "Hapus Kelas",
    `Apakah Anda yakin ingin menghapus kelas "${judulKelas}"?`,
    [
      {
        text: "Batal",
        style: "cancel",
      },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {

            // 🔥 DELETE KE SERVER
           const response = await fetch( `http://localhost:5000/api/class/delete-class/${kelas._id}`, 
            { 
              method: "DELETE", 
              headers: { 
                "Content-Type": "application/json", 
              }, 
            } 
          );

            const data = await response.json();

            console.log("DELETE RESPONSE:", data);

            if (!response.ok) { 
              throw new Error(data.message || "Gagal hapus"); 
            }

            // 🔥 HAPUS DARI ASYNCSTORAGE
            const stored = await AsyncStorage.getItem("kelas");

            let list = stored ? JSON.parse(stored) : [];

            const updated = list.filter(
            (item: any) => item._id !== kelas._id
);
            await AsyncStorage.setItem(
              "kelas",
              JSON.stringify(updated)
            );

            // 🔥 KEMBALI
            navigation.reset({
              index: 0,
              routes: [{ name: "Guru" }],
            });

          } catch (error) {
            console.log("Gagal menghapus kelas:", error);

            Alert.alert(
              "Error",
              "Gagal menghapus kelas"
            );
          }
        },
      },
    ]
  );
};

  // =========================
  // 🔥 SAVE ke AsyncStorage
  // =========================
  const saveUjian = async (data: any[]) => {
    try {
      await AsyncStorage.setItem(
        `ujian_${kelas._id}`,
        JSON.stringify(data)
      );
    } catch (e) {
      console.log("Gagal simpan ujian", e);
    }
  };

  

  // =========================
  // 🔥 LOAD pertama kali
  // =========================
  useFocusEffect(
  useCallback(() => {
    const loadUjian = async () => {
      try {
        const stored = await AsyncStorage.getItem(`ujian_${kelas._id}`);
        if (stored) {
          setUjianList(JSON.parse(stored));
        } else {
          setUjianList([]);
        }
      } catch (e) {
        console.log("Gagal load ujian", e);
      }
    };

    loadUjian();
  }, [kelas._id])
);

return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1D1A9B" />

      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <TouchableOpacity
  style={styles.side}
  onPress={() =>
    navigation.reset({
      index: 0,
      routes: [{ name: "Guru" }],
    })
  }
>
          <ChevronLeft size={28} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Kelola</Text>

        {/* Tombol Hapus Kelas */}
        <TouchableOpacity style={styles.side} onPress={handleDeleteClass}>
          <Trash2 size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

<View pointerEvents="none">
  <Image
    source={require("./tulis.png")}
    style={styles.bgImage}
    resizeMode="contain"
  />
</View>

      {/* ===== CARD ===== */}
      <View style={styles.codeCard}>
        <View style={styles.codeHeader}>
          <View style={styles.logoContainer}>
            <Image source={require("./123.png")} style={styles.logoImage} />
          </View>
          <Text style={styles.codeTitle}>{judulKelas}</Text>
        </View>

        <View style={styles.codeContainer}>
          <View style={styles.codeTopRow}>
            <Text style={styles.codeLabel}>Kode Kelas</Text>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.salinButton} onPress={salinKode}>
                <Text style={styles.salinText}>Salin Kode</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setShowQR(true)}
              >
                <Image source={require("./barcode.png")} style={styles.salinIcon} />
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.codeValue}>{kodeKelas}</Text>
          <Text style={styles.codeDescription}>
            Bagikan kode ini ke siswa untuk bergabung ke kelas.
          </Text>
        </View>

        {/* ===== STATS ===== */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
          <Text style={styles.statNumber}>
  {kelas?.siswa?.length || 0}
</Text>
<Text style={styles.statLabel}>Siswa</Text>
          </View>
          <View style={styles.statCard}>
  <Text style={styles.statNumber}>{ujianList.length}</Text>
  <Text style={styles.statLabel}>Ujian</Text>
</View>
         
        </View>
      </View>

      {/* ===== TAB ===== */}
      <View
        style={styles.tabContainer}
        onLayout={(e) => setTabWidth(e.nativeEvent.layout.width)}
      >
        <Animated.View
          style={[
            styles.slider,
            { transform: [{ translateX: sliderPosition }] },
          ]}
        />
        <TouchableOpacity style={styles.tabButton} onPress={() => switchTab("ujian")}>
          <Text style={activeTab === "ujian" ? styles.activeText : styles.inactiveText}>
            Ujian
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabButton} onPress={() => switchTab("siswa")}>
          <Text style={activeTab === "siswa" ? styles.activeText : styles.inactiveText}>
            Siswa
          </Text>
        </TouchableOpacity>
      </View>

      {/* ===== CONTENT ===== */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Soal Ujian</Text>
          {ujianList.map((item: any, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => {
              console.log("CARD DIKLIK"); // 🔥 taruh di sini
              navigation.navigate("DetailUjian", {
                ujian: item,
                kelas,
              });
            }}
  >

    {/* HEADER */}
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{item.judul}</Text>
    <TouchableOpacity
  onPress={(e) => {
    e.stopPropagation(); // 🔥 INI KUNCI TERAKHIR
    Alert.alert(
      "Hapus Ujian",
      "Yakin ingin menghapus ujian ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => {
            const updated = ujianList.filter((_, i) => i !== index);
            setUjianList(updated);
            saveUjian(updated);
          },
        },
      ]
    );
  }}
>
  <Text style={{ fontSize: 18 }}>⋮</Text>
</TouchableOpacity>
    </View>

    {/* INFO */}
    <Text style={styles.cardSub}>
      {item.jumlahSoal} Soal • {item.tanggal} • {item.durasi}
    </Text>

    {/* PROGRESS */}
    <View style={styles.progressBg}>
      <View style={styles.progressFill} />
    </View>

    {/* STATUS */}
    <View style={styles.statusRow}>
      <Text style={styles.statusSelesai}>
        {item.selesai} Selesai
      </Text>
      <Text style={styles.statusKerja}>
        {item.dikerjakan} Mengerjakan
      </Text>
      <Text style={styles.statusBelum}>
        {item.belum} Belum
      </Text>
    </View>

  </TouchableOpacity>
))}
         
  <TouchableOpacity
    style={styles.createButton}
    onPress={() => navigation.navigate("Formbuatsoal", { kelas })}
  >
    <Plus size={20} color="#fff" />
    <Text style={styles.createButtonText}>Buat Soal Ujian</Text>
  </TouchableOpacity>

        </View>
      </ScrollView>
    {showQR && (
  <View style={styles.qrOverlay}>
    <View style={styles.qrCard}>

      <Text style={styles.qrTitle}>
  Scan QR Kelas
</Text>

<QRCode
  value={String(kodeKelas || "KODE-KELAS")}
  size={220}
/>

<Text style={styles.qrCodeText}>
  {kodeKelas}
</Text>
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={() => setShowQR(false)}
      >
        <Text style={{ color: "#fff", fontWeight: "600" }}>
          Tutup
        </Text>
      </TouchableOpacity>

    </View>
  </View>
)}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },

  qrTitle: {
  fontSize: 20,
  fontWeight: "700",
  marginBottom: 20,
  color: "#1D1A9B",
},

qrCodeText: {
  marginTop: 16,
  fontSize: 18,
  fontWeight: "600",
  color: "#000",
},

qrOverlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,

  backgroundColor: "rgba(0,0,0,0.55)",

  justifyContent: "center",
  alignItems: "center",

  zIndex: 9999,
  elevation: 999,
},

qrCard: {
  backgroundColor: "#fff",
  width: "82%",
  borderRadius: 24,

  paddingVertical: 30,
  paddingHorizontal: 20,

  alignItems: "center",

  elevation: 20,
},

tabContainer: {
  flexDirection: "row",
  marginHorizontal: 16,
  marginTop: 12,
  backgroundColor: "#fff",
  borderRadius: 12,
  height: 44,
  position: "relative",
  overflow: "hidden",

  zIndex: 1,
  elevation: 2,
},

closeBtn: {
  marginTop: 20,
  backgroundColor: "#1D1A9B",
  paddingHorizontal: 30,
  paddingVertical: 10,
  borderRadius: 10,
},

  slider: {
    position: "absolute",
    width: "50%",
    height: "100%",
    backgroundColor: "#1D1A9B",
    borderRadius: 12,
  },
  activeText: {
    color: "#fff",
    fontWeight: "600",
  },
  inactiveText: {
    color: "#666",
    fontWeight: "500",
  },
  bgImage: {
    position: "absolute",
    top: 10,
    alignSelf: "center",
    width: 300,
    height: 300,
    opacity: 0.3,
    zIndex: 1,
    marginTop: -60,
  },
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  codeTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  header: {
    backgroundColor: "#1D1A9B",
    height: 200,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 20,
    paddingBottom: 100,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    elevation: 10,
  },
  side: {
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 8,
  },
  codeCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: -70,
    borderRadius: 12,
    padding: 20,
    elevation: 8,
    zIndex: 10,
  },
  codeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  logoContainer: {
    backgroundColor: "rgba(29,26,155,0.1)",
    borderRadius: 8,
    padding: 8,
    marginRight: 12,
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  logoImage: {
    width: 36,
    height: 36,
  },
  codeTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  codeContainer: {
    backgroundColor: "rgba(29,26,155,0.1)",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    position: "relative",
  },
  codeLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  codeValue: {
    fontSize: 20,
    fontWeight: "500",
  },
  actionRow: {
    position: "absolute",
    right: 0,
    top: "50%",
    transform: [{ translateY: -12 }],
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  salinButton: {
    backgroundColor: "#1D1A9B",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  salinText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  iconButton: {
    backgroundColor: "rgba(29,26,155,0.1)",
    padding: 4,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  salinIcon: {
    width: 26,
    height: 26,
    tintColor: "#1D1A9B",
  },
  codeDescription: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(29,26,155,0.1)",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 1,
    alignItems: "center",
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 17,
    fontWeight: "500",
    color: "#1D1A9B",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  section: {
    marginHorizontal: 16,
    marginTop: 40,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#1a1a1a",
  },
 createButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#B2DF20",
  borderRadius: 12,
  paddingVertical: 12,
  gap: 8,
  marginTop: 20, // 🔥 tambah ini
},
  createButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  card: {
  backgroundColor: "#fff",
  marginTop: 12,
  borderRadius: 14,
  padding: 14,
  elevation: 3,
},

cardHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

cardTitle: {
  fontSize: 15,
  fontWeight: "600",
},

cardSub: {
  fontSize: 12,
  color: "#666",
  marginTop: 4,
},

progressBg: {
  height: 6,
  backgroundColor: "#eee",
  borderRadius: 10,
  marginTop: 10,
},

progressFill: {
  width: "0%", // nanti kita bikin dinamis
  height: "100%",
  backgroundColor: "#1D1A9B",
  borderRadius: 10,
},

statusRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 8,
},

statusSelesai: {
  color: "green",
  fontSize: 12,
},

statusKerja: {
  color: "#f5a623",
  fontSize: 12,
},

statusBelum: {
  color: "red",
  fontSize: 12,
},
});