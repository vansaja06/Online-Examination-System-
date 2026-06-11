import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import {
  ChevronLeft,
  BarChart3,
  TrendingUp,
  Trophy,
  CircleSlash,
} from 'lucide-react-native';
import { Dimensions } from 'react-native';

export default function DetailUjian({ route, navigation }: any) {
  const { ujian, kelas } = route.params || {};

  const [currentUjian, setCurrentUjian] = React.useState(ujian);

  const [stats, setStats] = React.useState<any>(null);
  const [loadingStats, setLoadingStats] = React.useState(true);
  const rataRata = stats?.average ?? 0;

  const tertinggi = stats?.highest?.score ?? 0;
  const namaTertinggi = stats?.highest?.name ?? '-';

  const terendah = stats?.lowest?.score ?? 0;
  const namaTerendah = stats?.lowest?.name ?? '-';

  const totalSiswa = stats?.totalStudents ?? 0;
  const screenWidth = Dimensions.get('window').width;

  const chartData = {
    labels: stats?.distribution?.map((item: any) => item.range) || [],
    datasets: [
      {
        data: stats?.distribution?.map((item: any) => item.count) || [],
      },
    ],
  };
  React.useEffect(() => {
    fetchStatistik();
  }, []);

  const fetchStatistik = async () => {
    try {
      setLoadingStats(true);

      const response = await fetch(
        `http://localhost:5000/api/exam/statistics/${currentUjian._id}`,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal mengambil statistik');
      }

      setStats(data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleTutupUjian = () => {
    if (currentUjian?.ditutup) {
      Alert.alert('Info', 'Ujian ini sudah ditutup');
      return;
    }

    Alert.alert(
      'Tutup Ujian',
      'Setelah ditutup, siswa tidak bisa mengerjakan ujian ini.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Tutup',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                `http://localhost:5000/api/exam/close/${currentUjian._id}`,
                { method: 'PUT' },
              );

              const data = await response.json();

              if (!response.ok) {
                throw new Error(data.message || 'Gagal menutup ujian');
              }

              setCurrentUjian(data.exam);
              Alert.alert('Berhasil', 'Ujian telah ditutup');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ],
    );
  };

  const handleHapusSoal = () => {
    if (!currentUjian?.ditutup) {
      Alert.alert(
        'Ujian masih aktif',
        'Kamu wajib menutup ujian dulu sebelum menghapus soal.',
      );
      return;
    }

    Alert.alert('Hapus Soal', 'Yakin ingin menghapus ujian ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(
              `http://localhost:5000/api/exam/delete/${currentUjian._id}`,
              { method: 'DELETE' },
            );

            const data = await response.json();

            if (!response.ok) {
              throw new Error(data.message || 'Gagal menghapus ujian');
            }

            Alert.alert('Berhasil', 'Ujian berhasil dihapus');
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  const handleEditSoal = () => {
    navigation.navigate('Formbuatsoal', {
      kelas,
      ujian,
    });
  };

  const StatCard = ({ title, value, subtitle, icon, backgroundColor }: any) => (
    <View style={[styles.statCard, { backgroundColor }]}>
      <View style={styles.statHeader}>
        {icon}
        <Text style={styles.statTitle}>{title}</Text>
      </View>

      <Text style={styles.statValue}>{value}</Text>

      <Text style={styles.statSubtitle}>{subtitle}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1D1A9B" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={28} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Detail Ujian</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.pageTitle}>Statistik Nilai Sementara</Text>

        {/* Statistik */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Rata-rata"
            value={rataRata}
            subtitle={`${totalSiswa} Siswa`}
            backgroundColor="#A5A7F0"
            icon={<TrendingUp size={14} color="#FFFFFF" />}
          />

          <StatCard
            title="Tertinggi"
            value={tertinggi}
            subtitle={namaTertinggi}
            backgroundColor="#6466D8"
            icon={<Trophy size={14} color="#FFFFFF" />}
          />

          <StatCard
            title="Terendah"
            value={terendah}
            subtitle={namaTerendah}
            backgroundColor="#211D9F"
            icon={<CircleSlash size={14} color="#FFFFFF" />}
          />
        </View>

        {/* Card Ringkasan */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryIconBox}>
              <BarChart3 size={18} color="#1D1A9B" />
            </View>
            <Text style={styles.summaryTitle}>Ringkasan Nilai</Text>
          </View>

          <View style={{ alignItems: 'center' }}>
            <View style={styles.chartWrapper}>
              {/* garis horizontal */}
              {[0, 2, 4, 6, 8, 10, 12, 14, 16].reverse().map(num => (
                <View key={num} style={styles.chartRow}>
                  <Text style={styles.yAxisLabel}>{num}</Text>

                  <View style={styles.chartLine} />
                </View>
              ))}

              {/* batang */}
              <View style={styles.barContainer}>
                {stats?.distribution?.map((item: any, index: number) => (
                  <View key={index} style={styles.barItem}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: item.count * 28,
                        },
                      ]}
                    />

                    <Text style={styles.barLabel}>{item.range}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.noteBox}>
            <Text style={styles.noteText}>
              Catatan: Data ini adalah nilai sementara dari {totalSiswa} siswa
              yang telah mengerjakan. Statistik nilai akhir akan tersedia
              setelah semua siswa selesai mengerjakan.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.closeButton,
            currentUjian?.ditutup && { backgroundColor: '#E5E7EB' },
          ]}
          onPress={handleTutupUjian}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.closeButtonText,
              currentUjian?.ditutup && { color: '#6B7280' },
            ]}
          >
            {currentUjian?.ditutup ? 'Sudah Ditutup' : 'Tutup Ujian'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.editButton,
            !currentUjian?.ditutup && { backgroundColor: '#A5A7F0' },
          ]}
          onPress={handleHapusSoal}
          activeOpacity={0.8}
        >
          <Text style={styles.editButtonText}>Hapus Soal</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5F9',
  },

  header: {
    backgroundColor: '#1D1A9B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 12,
    paddingBottom: 16,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },

  headerSpacer: {
    width: 40,
  },

  scrollContent: {
    paddingBottom: 130,
  },

  pageTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 14,
  },

  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 10,
  },

  statCard: {
    flex: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 14,
    minHeight: 92,
    justifyContent: 'space-between',
  },

  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  statTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },

  statValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 14,
  },

  statUnavailable: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 18,
  },

  summaryCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginTop: 18,
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 3,
  },

  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },

  summaryIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EEF1FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },

  chartWrapper: {
    marginTop: 10,
    height: 320,
    justifyContent: 'flex-end',
    alignSelf: 'center',
    width: '100%',
  },

  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  yAxisLabel: {
    width: 24,
    fontSize: 12,
    color: '#6B7280',
  },

  chartLine: {
    flex: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },

  barContainer: {
    position: 'absolute',
    bottom: 0,
    left: 40,
    right: 10,

    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-end',
  },

  barItem: {
    alignItems: 'center',
    flex: 1,
  },

  bar: {
    width: 46,
    backgroundColor: '#5D5CDE',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },

  barLabel: {
    marginTop: 10,
    fontSize: 12,
    color: '#111827',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },

  emptyTitle: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },

  emptySubtitle: {
    marginTop: 10,
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 16,
  },

  noteBox: {
    marginTop: 10,
    backgroundColor: '#FFF4D8',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },

  noteText: {
    color: '#8A6D1D',
    fontSize: 12,
    lineHeight: 18,
  },

  statSubtitle: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 4,
  },

  bottomContainer: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 24,
    flexDirection: 'row',
    gap: 12,
  },

  closeButton: {
    flex: 1,
    backgroundColor: '#F9DDE1',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },

  closeButtonText: {
    color: '#D62839',
    fontSize: 18,
    fontWeight: '700',
  },

  editButton: {
    flex: 1,
    backgroundColor: '#211D9F',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },

  editButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
