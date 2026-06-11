import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  Animated,
  PanResponder,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  ChevronLeft,
  Bell,
  User,
  Mail,
  Phone,
  Calendar,
} from 'lucide-react-native';

import { Picker } from '@react-native-picker/picker';

import AsyncStorage from '@react-native-async-storage/async-storage';

const avatarOptions = [
  'https://api.dicebear.com/7.x/adventurer/png?seed=Ryan',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Alexa',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Daniel',
  'https://api.dicebear.com/7.x/adventurer/png?seed=Sophia',
];

const defaultSiswaAvatar = '';

const getProfileKey = (userData: any) => {
  const email = userData?.email?.toString().trim().toLowerCase();

  return `profile_siswa_${email}`;
};

const getAvatarKey = (userData: any) => {
  const email = userData?.email?.toString().trim().toLowerCase();

  return `avatar_siswa_${email}`;
};

const formatTanggalIndonesia = (date: Date) => {
  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];

  const tanggal = date.getDate();
  const namaBulan = bulan[date.getMonth()];
  const tahun = date.getFullYear();

  return `${tanggal} ${namaBulan} ${tahun}`;
};

export default function EditProfileSiswa({ navigation }: any) {
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const [user, setUser] = useState<any>(null);

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [nis, setNis] = useState('');

  const [phone, setPhone] = useState('');
  const [tanggal, setTanggal] = useState('');

  const [tanggalDate, setTanggalDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [gender, setGender] = useState('Laki-Laki');
  const [kelas, setKelas] = useState('');
  const [jurusan, setJurusan] = useState('');

  const [selectedAvatar, setSelectedAvatar] = useState('');

  const screenHeight = Dimensions.get('window').height;

  const INITIAL_POSITION = 250;

  const [translateY] = useState(new Animated.Value(INITIAL_POSITION));

  // LOAD DATA
  useEffect(() => {
    const getUser = async () => {
      const data = await AsyncStorage.getItem('user');

      if (data) {
        const parsed = JSON.parse(data);

        const savedProfileData = await AsyncStorage.getItem(
          getProfileKey(parsed),
        );

        const savedProfile = savedProfileData
          ? JSON.parse(savedProfileData)
          : {};

        const savedAvatar = await AsyncStorage.getItem(getAvatarKey(parsed));

        const finalUser = {
          ...parsed,
          ...savedProfile,
          avatar: savedAvatar || savedProfile.avatar || parsed.avatar || '',
        };

        setUser(finalUser);

        setNama(finalUser.nama || '');
        setEmail(finalUser.email || '');
        setNis(finalUser.nis || '');

        setPhone(finalUser.phone || '');
        setTanggal(finalUser.tanggal || '');

        setGender(finalUser.gender || 'Laki-Laki');
        setKelas(finalUser.kelas || '11 SMK');
        setJurusan(finalUser.jurusan || 'PPLG');

        setSelectedAvatar(finalUser.avatar || defaultSiswaAvatar);
      }
    };

    getUser();
  }, []);

  // SAVE
  const handleSave = async () => {
    const updatedProfile = {
      nama,
      nis,
      phone,
      tanggal,
      gender,
      kelas,
      jurusan,
      avatar: selectedAvatar,
    };

    const updatedUser = {
      ...(user || {}),
      email,
      ...updatedProfile,
    };

    await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

    await AsyncStorage.setItem(
      getProfileKey(updatedUser),
      JSON.stringify(updatedProfile),
    );

    await AsyncStorage.setItem(getAvatarKey(updatedUser), selectedAvatar);

    Alert.alert('Berhasil', 'Profile berhasil diupdate!');

    navigation.goBack();
  };

  const handleChangeTanggal = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (selectedDate) {
      setTanggalDate(selectedDate);
      setTanggal(formatTanggalIndonesia(selectedDate));
    }
  };

  // DRAG
  const MIN_POSITION = 0;
  const MAX_POSITION = INITIAL_POSITION;

  const currentYRef = useRef(INITIAL_POSITION);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,

      onMoveShouldSetPanResponder: (_, gesture) => {
        return (
          Math.abs(gesture.dy) > 20 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.5
        );
      },

      onPanResponderGrant: () => {
        setIsDraggingSheet(true);
        translateY.stopAnimation(value => {
          currentYRef.current = value;
        });
      },

      onPanResponderMove: (_, gesture) => {
        let newY = currentYRef.current + gesture.dy;

        if (newY < MIN_POSITION) newY = MIN_POSITION;
        if (newY > MAX_POSITION) newY = MAX_POSITION;

        translateY.setValue(newY);
      },

      onPanResponderRelease: (_, gesture) => {
        let finalPosition = currentYRef.current + gesture.dy;

        if (gesture.vy < -0.35 || finalPosition < INITIAL_POSITION / 2) {
          finalPosition = MIN_POSITION;
        } else {
          finalPosition = MAX_POSITION;
        }

        Animated.timing(translateY, {
          toValue: finalPosition,
          duration: 260,
          useNativeDriver: true,
        }).start(() => {
          currentYRef.current = finalPosition;
          setIsDraggingSheet(false);
        });
      },

      onPanResponderTerminate: () => {
        setIsDraggingSheet(false);
      },
    }),
  ).current;

  if (!user) {
    return (
      <Text
        style={{
          marginTop: 50,
          textAlign: 'center',
        }}
      >
        Loading...
      </Text>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2417B8" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={28} color="#FFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Edit Profil</Text>

        <TouchableOpacity>
          <Bell size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* PROFILE */}
      <View style={styles.topSection}>
        <Image
          source={
            selectedAvatar ? { uri: selectedAvatar } : require('./profile.png')
          }
          style={styles.profileImage}
        />

        <Text style={styles.profileName}>{nama || 'Siswa'}</Text>
      </View>

      {/* FORM */}
      <Animated.View
        style={[
          styles.formContainer,
          {
            transform: [{ translateY }],
            height: screenHeight,
          },
        ]}
        {...panResponder.panHandlers}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
          contentContainerStyle={styles.scrollContent}
          scrollEnabled={!isDraggingSheet}
        >
          <View {...panResponder.panHandlers}>
            <View style={styles.dragIndicator} />
          </View>

          {/* NAMA */}
          <Text style={styles.label}>Nama Lengkap</Text>

          <View style={styles.inputWrapper}>
            <User size={20} color="#333" />

            <TextInput
              style={styles.input}
              value={nama}
              onChangeText={setNama}
              placeholder="Masukkan nama lengkap"
              placeholderTextColor="#999"
            />
          </View>

          {/* EMAIL */}
          <Text style={styles.label}>Email</Text>

          <View style={styles.inputWrapper}>
            <Mail size={20} color="#333" />

            <Text style={styles.emailText}>{email}</Text>
          </View>

          {/* NO HP */}
          <Text style={styles.label}>Nomor HP</Text>

          <View style={styles.inputWrapper}>
            <Phone size={20} color="#333" />

            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="Contoh: 081234567890"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>

          {/* TANGGAL LAHIR */}
          <Text style={styles.label}>Tanggal Lahir</Text>

          <TouchableOpacity
            style={styles.inputWrapper}
            activeOpacity={0.8}
            onPress={() => setShowDatePicker(true)}
          >
            <Calendar size={20} color="#333" />

            <Text
              style={[
                styles.dateText,
                {
                  color: tanggal ? '#111' : '#999',
                },
              ]}
            >
              {tanggal || 'Pilih tanggal lahir'}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={tanggalDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
              onChange={handleChangeTanggal}
              maximumDate={new Date()}
            />
          )}
          {/* GENDER + NIS */}
          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.label}>Gender</Text>

              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={gender}
                  onValueChange={itemValue => setGender(itemValue)}
                  style={styles.picker}
                  dropdownIconColor="#2417B8"
                >
                  <Picker.Item label="Laki-Laki" value="Laki-Laki" />

                  <Picker.Item label="Perempuan" value="Perempuan" />
                </Picker>
              </View>
            </View>

            <View style={styles.half}>
              <Text style={styles.label}>NIS</Text>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { marginLeft: 0 }]}
                  value={nis}
                  onChangeText={setNis}
                  placeholder="Masukkan NIS"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* KELAS + JURUSAN */}
          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.label}>Kelas</Text>

              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={kelas}
                  onValueChange={itemValue => setKelas(itemValue)}
                  style={styles.picker}
                  dropdownIconColor="#2417B8"
                  mode="dropdown"
                >
                  <Picker.Item label="Pilih Kelas" value="" />

                  <Picker.Item label="10 SMK" value="10 SMK" />

                  <Picker.Item label="11 SMK" value="11 SMK" />

                  <Picker.Item label="12 SMK" value="12 SMK" />
                </Picker>
              </View>
            </View>

            <View style={styles.half}>
              <Text style={styles.label}>Jurusan</Text>

              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={jurusan}
                  onValueChange={itemValue => setJurusan(itemValue)}
                  style={styles.picker}
                  dropdownIconColor="#2417B8"
                  mode="dropdown"
                >
                  <Picker.Item label="Pilih Jurusan" value="" />

                  <Picker.Item label="PPLG" value="PPLG" />

                  <Picker.Item label="TJKT" value="TJKT" />

                  <Picker.Item label="DKV" value="DKV" />
                </Picker>
              </View>
            </View>
          </View>

          {/* AVATAR */}
          <Text style={styles.avatarTitle}>Avatar</Text>

          <View style={styles.avatarContainer}>
            {avatarOptions.map((avatar, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSelectedAvatar(avatar)}
              >
                <Image
                  source={{
                    uri: avatar,
                  }}
                  style={[
                    styles.avatarOption,
                    selectedAvatar === avatar && styles.avatarActive,
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* SAVE */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveText}>Simpan</Text>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1D1A9B',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 60,
  },

  headerTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '700',
  },

  topSection: {
    alignItems: 'center',
    marginTop: 20,
  },

  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFF',
  },

  profileName: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 10,
  },

  formContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#F4F4F4',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 20,
    elevation: 10,
  },

  dragIndicator: {
    width: 50,
    height: 5,
    backgroundColor: '#BDBDBD',
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    paddingHorizontal: 12,
    height: 50,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    color: '#111',
  },

  emailText: {
    marginLeft: 10,
    color: '#777',
    fontSize: 14,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  half: {
    width: '48%',
  },

  pickerContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    height: 50,
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 14,
  },

  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatarOption: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 14,
  },

  avatarActive: {
    borderWidth: 3,
    borderColor: '#2417B8',
  },

  saveButton: {
    alignSelf: 'flex-end',
    marginTop: 30,
    marginBottom: 40,
  },

  saveText: {
    fontSize: 18,
    fontWeight: '700',
  },

  dateText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '500',
  },

  scrollContent: {
    paddingBottom: 120,
  },

  picker: {
    color: '#111',
    height: 50,
    width: '100%',
  },
});
