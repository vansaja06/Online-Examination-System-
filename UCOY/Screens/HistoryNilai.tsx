import React, { useEffect, useMemo, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';

import {
  ChevronLeft,
  Clock3,
  ArrowUp,
  ArrowDown,
  Info,
  ClipboardList,
} from 'lucide-react-native';

export default function HistoryNilai({
  navigation,
  route,
}: any) {
  const { user } = route.params;

  const [history, setHistory] = useState([]);
  const [sortType, setSortType] = useState<'tinggi' | 'rendah'>(
    'tinggi',
  );

  const loadHistory = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/history/siswa/${user._id}`,
      );

      const data = await res.json();

      setHistory(data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // SORTING
  const sortedHistory = useMemo(() => {
    const copied = [...history];

    if (sortType === 'tinggi') {
      return copied.sort(
        (a: any, b: any) => b.nilai - a.nilai,
      );
    }

    return copied.sort(
      (a: any, b: any) => a.nilai - b.nilai,
    );
  }, [history, sortType]);

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={30} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>
          Histori Nilai
        </Text>

        {/* spacer */}
        <View style={{ width: 30 }} />
      </View>

      <View style={styles.sortContainer}>
  <View style={styles.line} />

  {/* TERTINGGI */}
  <TouchableOpacity
    style={[
      styles.sortButton,
      sortType === 'tinggi'
        ? styles.activeButton
        : styles.inactiveButton,
    ]}
    onPress={() => setSortType('tinggi')}
  >
    <ArrowUp
      size={30}
      color="#241FAF"
    />
  </TouchableOpacity>

  {/* TERENDAH */}
  <TouchableOpacity
    style={[
      styles.sortButton,
      styles.rightButton,
      sortType === 'rendah'
        ? styles.activeButton
        : styles.inactiveButton,
    ]}
    onPress={() => setSortType('rendah')}
  >
    <ArrowDown
      size={30}
      color="#241FAF"
    />
  </TouchableOpacity>

  <View style={styles.labelRow}>
    <Text style={styles.label}>
      Tertinggi
    </Text>

    <Text style={styles.label}>
      Terendah
    </Text>
  </View>
</View>

      {/* CONTENT */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 120,
          paddingTop: 30,
        }}
      >
        {sortedHistory.map(
          (item: any, index) => (
            <View
              key={index}
              style={styles.timelineRow}
            >
              {/* SCORE */}
              <View style={styles.leftSection}>
                <View style={styles.nilaiCircle}>
                  <Text style={styles.nilaiText}>
                    {item.nilai}
                  </Text>
                </View>

                {index !==
                  sortedHistory.length - 1 && (
                  <View style={styles.verticalLine} />
                )}
              </View>

              {/* CARD */}
              <View style={styles.card}>
                <View style={styles.topRow}>
                  <ClipboardList
                    size={24}
                    color="#000"
                  />

                 <Text style={styles.mapel}>
                    {item.judulUjian}
                  </Text>
                </View>

                <Text style={styles.desc}>
                  Anda telah menyelesaikan
                  ujian dan mendapatkan
                  predikat {item.predikat}
                </Text>

                <View style={styles.timeRow}>
                  <Clock3
                    size={14}
                    color="#777"
                  />

                  <Text style={styles.time}>
                    {item.waktu} WIB
                  </Text>
                </View>
              </View>
            </View>
          ),
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F4',
  },

  // HEADER
 // HEADER
header: {
  height: 135, // sebelumnya 180
  backgroundColor: '#241FAF',

  borderBottomLeftRadius: 35,
  borderBottomRightRadius: 35,

  paddingHorizontal: 20,

  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',

  paddingTop: 50, // biar responsive & tidak terlalu atas
},

title: {
  color: '#fff',

  fontSize: 22,
  fontWeight: '700',

  flex: 1,
  textAlign: 'center',

  marginTop: -2,
},

// SORT
sortContainer: {
  marginTop: -35,
  marginBottom: 10,

  paddingHorizontal: 28,
},

line: {
  borderStyle: 'dashed',
  borderWidth: 1,
  borderColor: '#999',

  position: 'absolute',

  top: 35,
  left: 90,
  right: 90,
},

sortButton: {
  width: 70,
  height: 70,

  borderRadius: 35,

  justifyContent: 'center',
  alignItems: 'center',

  elevation: 5,
},

activeButton: {
  backgroundColor: '#B7E300',
},

inactiveButton: {
  backgroundColor: '#fff',
},

rightButton: {
  position: 'absolute',
  right: 28,
  top: 0,
},

  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',

    marginTop: 10,
    paddingHorizontal: 4,
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },

  // TIMELINE
  timelineRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },

  leftSection: {
    width: 65,
    alignItems: 'center',
  },

  nilaiCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,

    backgroundColor: '#E5E5E5',

    justifyContent: 'center',
    alignItems: 'center',
  },

  nilaiText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#241FAF',
  },

  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#D6D6D6',
    marginTop: 4,
  },

  // CARD
  card: {
    flex: 1,

    backgroundColor: '#fff',

    borderRadius: 16,

    padding: 16,

    borderLeftWidth: 6,
    borderLeftColor: '#B7E300',

    elevation: 2,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  mapel: {
    marginLeft: 10,

    backgroundColor: '#241FAF',

    color: '#fff',

    paddingHorizontal: 12,
    paddingVertical: 5,

    borderRadius: 7,

    overflow: 'hidden',

    fontWeight: '700',
  },

  desc: {
    marginTop: 14,

    fontSize: 14,
    lineHeight: 24,

    color: '#222',
  },

  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',

    marginTop: 14,
  },

  time: {
    marginLeft: 6,
    color: '#777',
    fontSize: 13,
  },
});