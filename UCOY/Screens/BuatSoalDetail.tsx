import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  PermissionsAndroid,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { Image as ImageIcon, Check, ImagesIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import axios from 'axios';

type Props = NativeStackScreenProps<RootStackParamList, 'BuatSoalDetail'>;

export default function BuatSoalDetail({ route, navigation }: Props) {
  const { jumlahSoal, kelas, judul, tanggal, waktu, durasi, guruNama } =
    route.params;
  const insets = useSafeAreaInsets();

  const [currentSoal, setCurrentSoal] = useState<number>(0);

  const soalArray = Array.from({ length: jumlahSoal });

  const [soalData, setSoalData] = useState(
    Array.from({ length: jumlahSoal }, () => ({
      pertanyaan: '',

      gambar: '',

      pilihan: ['', '', '', '', ''],

      jawabanBenar: null as number | null,
    })),
  );

  const pilihGambar = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
      );

      console.log('PERMISSION:', granted);

      const result = await launchImageLibrary({
        mediaType: 'photo',
      });

      console.log('RESULT:', result);

      if (result.assets && result.assets[0]) {
        const image = result.assets[0];

        console.log('IMAGE:', image);

        const formData = new FormData();

        formData.append('image', {
          uri: image.uri,
          type: image.type,
          name: image.fileName,
        } as any);

        const response = await axios.post(
          'http://localhost:5000/api/upload/image',
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );

        console.log('UPLOAD:', response.data);

        Alert.alert('UPLOAD BERHASIL', JSON.stringify(response.data));

        const newData = [...soalData];

        newData[currentSoal].gambar = response.data.imageUrl;

        setSoalData(newData);
      }
    } catch (err) {
      console.log('ERROR PICK IMAGE:', err);

      Alert.alert('ERROR', JSON.stringify(err));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* HEADER */}
        <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: 20 }}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Buat Soal Ujian</Text>

          <View style={{ width: 20 }} />
        </View>

        {/* NOMOR SOAL */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.nomorSoalScroll}
          contentContainerStyle={styles.nomorSoalContent}
          keyboardShouldPersistTaps="handled"
        >
          {soalArray.map((_, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.circle,
                currentSoal === index && styles.circleActive,
              ]}
              onPress={() => setCurrentSoal(index)}
            >
              <Text
                style={[
                  styles.circleText,
                  currentSoal === index && { color: '#fff' },
                ]}
              >
                {String(index + 1).padStart(2, '0')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.separator} />

        {/* CONTENT */}
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          contentContainerStyle={{
            paddingBottom: 20,
          }}
        >
          <Text style={styles.sectionTitle}>Edit Soal #{currentSoal + 1}</Text>

          <Text style={{ marginTop: 10 }}>Pertanyaan</Text>
          <TextInput
            value={soalData[currentSoal].pertanyaan}
            onChangeText={text => {
              const newData = [...soalData];
              newData[currentSoal].pertanyaan = text;
              setSoalData(newData);
            }}
            placeholder="Tulis pertanyaan di sini..."
            style={styles.box}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity onPress={pilihGambar}>
            <Text
              style={{ marginTop: 10, color: '#1D1A9B', fontWeight: '500' }}
            >
              <ImagesIcon color={'#1D1A9B'} size={15} /> Posting Gambar
              (Opsional)
            </Text>
          </TouchableOpacity>

          {soalData[currentSoal].gambar ? (
            <Image
              source={{
                uri: soalData[currentSoal].gambar,
              }}
              style={{
                width: '100%',
                height: 200,
                borderRadius: 16,
                marginTop: 14,
              }}
            />
          ) : null}

          <Text style={{ marginTop: 15 }}>Pilihan Jawaban</Text>

          {['A', 'B', 'C', 'D', 'E'].map((item, i) => (
            <View key={i} style={styles.option}>
              <TouchableOpacity
                style={[
                  styles.radio,
                  soalData[currentSoal].jawabanBenar === i &&
                    styles.radioActive,
                ]}
                onPress={() => {
                  const newData = [...soalData];
                  newData[currentSoal].jawabanBenar = i;
                  setSoalData(newData);
                }}
              >
                {soalData[currentSoal].jawabanBenar === i && (
                  <Check size={14} color="#fff" />
                )}
              </TouchableOpacity>

              <View
                style={[
                  styles.inputWrapper,
                  soalData[currentSoal].jawabanBenar === i &&
                    styles.inputActive,
                ]}
              >
                <Text
                  style={[
                    styles.optionInside,
                    soalData[currentSoal].jawabanBenar === i && {
                      color: '#fff',
                    },
                  ]}
                >
                  {item}.
                </Text>

                <TextInput
                  value={soalData[currentSoal].pilihan[i]}
                  onChangeText={text => {
                    const newData = [...soalData];
                    newData[currentSoal].pilihan[i] = text;
                    setSoalData(newData);
                  }}
                  placeholder="Tulis jawaban..."
                  placeholderTextColor={
                    soalData[currentSoal].jawabanBenar === i ? '#fff' : '#999'
                  }
                  style={[
                    styles.inputText,
                    soalData[currentSoal].jawabanBenar === i && {
                      color: '#fff',
                    },
                  ]}
                  returnKeyType="done"
                />
              </View>
            </View>
          ))}

          <Text
            style={{
              marginBottom: 20,
              fontSize: 12,
              padding: 5,
              marginTop: 10,
            }}
          >
            Tekan ikon centang untuk menandai jawaban benar.
          </Text>
        </ScrollView>

        <View style={styles.footerButton}>
          <TouchableOpacity
            style={styles.btnBack}
            onPress={() => {
              if (currentSoal > 0) {
                setCurrentSoal(currentSoal - 1);
              } else {
                navigation.goBack();
              }
            }}
          >
            <Text>{currentSoal === 0 ? 'Kembali' : 'Soal Sebelumnya'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnNext}
            onPress={async () => {
              if (currentSoal < jumlahSoal - 1) {
                setCurrentSoal(currentSoal + 1);
              } else {
                try {
                  const dataUjian = {
                    kelasId: kelas._id,
                    judul,
                    tanggal,
                    waktu,
                    durasi: Number(durasi),
                    jumlahSoal,
                    soal: soalData,
                    guruNama,
                    selesai: 0,
                    dikerjakan: 0,
                    belum: 0,
                  };

                  console.log(dataUjian);

                  await axios.post(
                    'http://localhost:5000/api/exam/create',
                    dataUjian,
                  );

                  Alert.alert('Berhasil', 'Ujian berhasil dipublikasikan', [
                    {
                      text: 'OK',
                      onPress: () => {
                        navigation.replace('DetailKelasGuru', { kelas });
                      },
                    },
                  ]);
                } catch (error: any) {
                  console.log(
                    'ERROR ASLI:',
                    error.response?.data || error.message,
                  );

                  Alert.alert(
                    'Error',
                    JSON.stringify(error.response?.data || error.message),
                  );
                }
              }
            }}
          >
            <Text style={{ color: '#fff' }}>
              {currentSoal === jumlahSoal - 1 ? 'Publikasikan' : 'Selanjutnya'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 8,
  },

  title: {
    fontSize: 18,
    fontWeight: '600',
  },

  circle: {
    width: 50,
    height: 50,
    borderRadius: 100,
    borderColor: '#ccc',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
    marginVertical: 10,
  },

  circleActive: {
    backgroundColor: '#1D1A9B',
    borderWidth: 0,
  },

  circleText: {
    color: '#999',
    fontWeight: '500',
    fontSize: 15,
  },

  content: {
    flex: 1,
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
  },

  sectionTitle: { fontSize: 16, fontWeight: 'bold' },

  box: {
    height: 85,
    borderWidth: 1,
    borderColor: '#DADADA',
    borderRadius: 12,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    textAlignVertical: 'top',
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },

  radio: {
    width: 32,
    height: 32,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#bbb',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  radioActive: {
    backgroundColor: '#1D1A9B',
    borderWidth: 0,
  },

  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DADADA',
    borderRadius: 12,
    paddingHorizontal: 12,
  },

  inputActive: {
    backgroundColor: '#1D1A9B',
    borderColor: '#1D1A9B',
  },

  optionInside: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 8,
    color: '#333',
  },

  inputText: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
  },

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 14,
    marginBottom: 40,
  },

  btnBack: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#B2DF20',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginRight: 10,
    backgroundColor: '#F4FBE7',
  },

  btnNext: {
    flex: 1,
    backgroundColor: '#B2DF20',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },

  separator: {
    height: 1,
    backgroundColor: '#CED0CE',
    width: '100%',
  },

  nomorSoalScroll: {
    flexGrow: 0,
    height: 90,
    maxHeight: 90,
    marginTop: 10,
    marginBottom: 10,
  },

  nomorSoalContent: {
    paddingLeft: 12,
    paddingRight: 12,
    alignItems: 'center',
  },

  contentContainer: {
    paddingBottom: 140,
  },

  footerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'android' ? 18 : 24,
    backgroundColor: '#fff',
  },
});
