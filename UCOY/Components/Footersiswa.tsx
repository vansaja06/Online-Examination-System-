import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { House, UserRound, BookOpen } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';

const { width } = Dimensions.get('window');

const CENTER_BUTTON_SIZE = 58;
const TAB_BAR_HEIGHT = 70;
const CUTOUT_RADIUS = 42;
const CUTOUT_DEPTH = 38;

const COLORS = {
  primary: '#2417B8',
  background: '#FFFFFF',
  inactive: '#9CB1CD',
};

interface Props {
  activeTab: 'home' | 'profile';

    user: any;
}

const getPath = () => {
  const center = width / 2;
  const r = CUTOUT_RADIUS;
  const d = CUTOUT_DEPTH;

  return `
    M0 14
    Q0 0 14 0
    H${center - r - 22}

    C${center - r - 8} 0 ${center - r} 8 ${center - r + 4} 22
    C${center - r + 12} ${d} ${center - 24} ${d} ${center} ${d}
    C${center + 24} ${d} ${center + r - 12} ${d} ${center + r - 4} 22
    C${center + r} 8 ${center + r + 8} 0 ${center + r + 22} 0

    H${width - 14}
    Q${width} 0 ${width} 14
    V${TAB_BAR_HEIGHT}
    H0
    Z
  `;
};

export default function Footersiswa({ activeTab, user }: Props) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.footerWrapper}>
      <Svg
        width={width}
        height={TAB_BAR_HEIGHT}
        viewBox={`0 0 ${width} ${TAB_BAR_HEIGHT}`}
        style={styles.svg}
      >
        <Path d={getPath()} fill={COLORS.background} />
      </Svg>

     <TouchableOpacity
        activeOpacity={0.85}
        style={styles.fabButton}
        onPress={() =>
          navigation.navigate('HistoryNilai', { user })
        }
      >
        <BookOpen size={30} color="#FFFFFF" strokeWidth={2.5} />
      </TouchableOpacity>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={styles.tabItem}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Siswa', {
            user,
          })}
        >
          <House
            size={22}
            strokeWidth={2.4}
            color={activeTab === 'home' ? COLORS.primary : COLORS.inactive}
          />
          <Text
            style={[
              styles.text,
              {
                color: activeTab === 'home' ? COLORS.primary : COLORS.inactive,
              },
            ]}
          >
            Beranda
          </Text>
        </TouchableOpacity>

        <View style={styles.centerSpacer} />

        <TouchableOpacity
          style={styles.tabItem}
          activeOpacity={0.8}
          onPress={() => navigation.navigate(
            'Profilesiswa',
            {
              user,
            },
          )}
        >
          <UserRound
            size={22}
            strokeWidth={2.4}
            color={activeTab === 'profile' ? COLORS.primary : COLORS.inactive}
          />
          <Text
            style={[
              styles.text,
              {
                color:
                  activeTab === 'profile' ? COLORS.primary : COLORS.inactive,
              },
            ]}
          >
            Profil
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footerWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: TAB_BAR_HEIGHT + 34,
    alignItems: 'center',
    zIndex: 1,
    elevation: 99,
  },

  svg: {
    position: 'absolute',
    bottom: 0,
    left: 0,

    ...Platform.select({
      android: {
        elevation: 14,
      },
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: -3 },
        shadowRadius: 12,
      },
    }),
  },

  tabContainer: {
    position: 'absolute',
    bottom: 0,
    width: width,
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 2,
  },

  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },

  centerSpacer: {
    width: CENTER_BUTTON_SIZE + 48,
  },

  fabButton: {
    position: 'absolute',
    top: 6,
    width: CENTER_BUTTON_SIZE,
    height: CENTER_BUTTON_SIZE,
    borderRadius: CENTER_BUTTON_SIZE / 2,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,

    ...Platform.select({
      android: {
        elevation: 18,
      },
      ios: {
        shadowColor: COLORS.primary,
        shadowOpacity: 0.35,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 10,
      },
    }),
  },

  text: {
    fontSize: 13,
    marginTop: 3,
    fontWeight: '500',
  },
});
