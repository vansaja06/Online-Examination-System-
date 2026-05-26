import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  ScrollView,
} from 'react-native';

import {
  ChevronLeft,
  Clock3,
  Calendar,
} from 'lucide-react-native';

export default function DetailUjianSiswa({
  navigation,
  route,
}: any) {
  const { ujian, kelas, user } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#241FAF"
      />

      {/* HEADER */}

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={30} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {kelas.mapel} Kelas {kelas.namaKelas}
        </Text>

        <Image
          source={require('./tulis.png')}
          style={styles.bgImage}
        />
      </View>

      {/* CARD */}

      <ScrollView
  style={styles.card}
  showsVerticalScrollIndicator={false}
  contentContainerStyle={{
    paddingBottom: 30,
  }}
>
        <Text style={styles.title}>
          {ujian.judul}
        </Text>

        <Text style={styles.label}>
          Jadwal Ujian
        </Text>

        {/* TANGGAL */}

        <View style={styles.row}>
          <Calendar size={20} color="#000" />

          <Text style={styles.info}>
            {ujian.tanggal}
          </Text>
        </View>

        {/* WAKTU */}

        <View style={styles.row}>
          <Clock3 size={20} color="#000" />

          <Text style={styles.info}>
            {ujian.waktu}
          </Text>
        </View>

        {/* SISWA */}

        <View style={styles.studentRow}>
          {kelas?.siswa
          .slice(0, 3)
              .map((item: any, index: number) => (
                <Image
                  key={item._id || index}
                  source={
                    item?.avatar
                      ? { uri: item.avatar }
                      : require('./profile.png')
                  }
                  style={styles.studentImage}
                />
              ))}

          <Text style={styles.studentText}>
            + {kelas?.siswa?.length || 0} anggota
          </Text>
        </View>

        {/* RULE */}

        <Text style={styles.ruleTitle}>z
          Aturan Mengerjakan
        </Text>

        <Text style={styles.rule}>
          1. Setiap peserta wajib login menggunakan NIS serta mengisi token ujian.
        </Text>

        <Text style={styles.rule}>
          2. Peserta hanya boleh membuka Aplikasi UCOY selama ujian berlangsung.
        </Text>

        <Text style={styles.rule}>
          3. Dilarang membuka aplikasi lain, layar belah, mengusap layar untuk keluar, menjawab pesan, atau menekan tombol “x” selama ujian berlangsung.
        </Text>

        <Text
          style={[
            styles.rule,
            {
              marginBottom: 30,
            },
          ]}
        >
          4. Jika terdeteksi, sistem akan langsung mengunci ujian dan menampilkan pesan: “Pelanggaran terdeteksi. Ujian di-reset.”
        </Text>

        {/* BUTTON */}

        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            navigation.navigate('KerjakanUjian', {
              ujian,
              kelas,
              user,
            })
          }
        >
          <Text style={styles.buttonText}>
            Mulai Ujian
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },

  header: {
    backgroundColor: '#241FAF',
    height: 220,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    alignItems: 'center',
  },

  backButton: {
    position: 'absolute',
    left: 20,
    top: 58,
    zIndex: 999,
  },

  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 60,
  },

  bgImage: {
    width: 200,
    height: 200,
    opacity: 0.1,
    position: 'absolute',
    top: 20,
  },

  card: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: -40,
    borderRadius: 30,
    padding: 22,
    flex: 1,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    color: '#000',
  },

  label: {
    marginTop: 28,
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },

  info: {
    marginLeft: 10,
    fontSize: 18,
    color: '#111',
  },

  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
  },

  studentImage: {
    width: 38,
    height: 38,
    borderRadius: 20,
    marginRight: -10,
    borderWidth: 2,
    borderColor: '#fff',
  },

  studentText: {
    marginLeft: 18,
    fontSize: 17,
  },

  ruleTitle: {
    marginTop: 32,
    fontSize: 24,
    fontWeight: '700',
    color: '#111',
  },

  rule: {
    marginTop: 14,
    fontSize: 16,
    lineHeight: 28,
    color: '#333',
  },

  button: {
    backgroundColor: '#B8E61B',
    height: 58,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 12,
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
  },
});