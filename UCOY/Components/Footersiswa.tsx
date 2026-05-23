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

const CENTER_BUTTON_SIZE = 72;
const TAB_BAR_HEIGHT = 80;
const GAP = 8;
const CURVE_DEPTH = 40;

const COLORS = {
  primary: '#1A1CAD',
  background: '#FFFFFF',
  textActive: '#1A1CAD',
  textInactive: '#9CB1CD',
};

interface Props {
  activeTab: 'home' | 'profile';
}

const getPath = () => {
  const center = width / 2;
  const radius = CENTER_BUTTON_SIZE / 2 + GAP;

  return `
    M0 0
    H${center - radius}
    C${center - radius + 8} 0 ${
    center - radius + 12
  } ${CURVE_DEPTH} ${center} ${CURVE_DEPTH}
    C${center + radius - 12} ${CURVE_DEPTH} ${center + radius - 8} 0 ${
    center + radius
  } 0
    H${width}
    V${TAB_BAR_HEIGHT}
    H0
    Z
  `;
};

export default function Footersiswa({ activeTab }: Props) {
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

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={styles.tabLeft}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Siswa')}
        >
          <House
            size={25}
            strokeWidth={2.3}
            color={
              activeTab === 'home' ? COLORS.textActive : COLORS.textInactive
            }
          />
          <Text
            style={[
              styles.text,
              {
                color:
                  activeTab === 'home'
                    ? COLORS.textActive
                    : COLORS.textInactive,
              },
            ]}
          >
            Beranda
          </Text>
        </TouchableOpacity>

        <View style={styles.centerSpacer} />

        <TouchableOpacity
          style={styles.tabRight}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Profilesiswa')}
        >
          <UserRound
            size={25}
            strokeWidth={2.3}
            color={
              activeTab === 'profile' ? COLORS.textActive : COLORS.textInactive
            }
          />
          <Text
            style={[
              styles.text,
              {
                color:
                  activeTab === 'profile'
                    ? COLORS.textActive
                    : COLORS.textInactive,
              },
            ]}
          >
            Profil
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity activeOpacity={0.9} style={styles.fabButton}>
        <BookOpen size={30} strokeWidth={2.4} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  footerWrapper: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: TAB_BAR_HEIGHT,
    zIndex: 10,
    elevation: 24,
  },

  svg: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    ...Platform.select({
      android: {
        elevation: 10,
      },
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowOffset: { width: 0, height: -4 },
        shadowRadius: 10,
      },
    }),
  },

  tabContainer: {
    flexDirection: 'row',
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 2,
  },

  tabLeft: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 6,
  },

  tabRight: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 6,
  },

  centerSpacer: {
    width: CENTER_BUTTON_SIZE + GAP * 2 + 16,
  },

  text: {
    fontSize: 14,
    marginTop: 4,
    fontWeight: '500',
  },

  fabButton: {
    position: 'absolute',
    top: -CURVE_DEPTH,
    left: width / 2 - CENTER_BUTTON_SIZE / 2,
    width: CENTER_BUTTON_SIZE,
    height: CENTER_BUTTON_SIZE,
    borderRadius: CENTER_BUTTON_SIZE / 2,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,

    ...Platform.select({
      android: {
        elevation: 12,
      },
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.18,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 6,
      },
    }),
  },
});
