// screens/PendingShiftsScreen.tsx
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import Screen from '../components/Screen';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, GlobalStyles, Fonts } from '../constants/Theme';

const PendingShiftsScreen = () => {
    return (
        <Screen>       
        {/* Main Card */}
      {/* App Title */}
      <View style={styles.appTitleContainer}>
        <Text style={styles.appTitle}>FoodForward</Text>
      </View>
  </Screen>
    );

}

const styles = StyleSheet.create({
  appTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },

  appTitle: {
    fontSize: 36,
    fontWeight: Fonts.weightBold,
    color: Colors.light.text,
    fontFamily: Fonts.primary,
    lineHeight: 100,
  }, 

})


export default PendingShiftsScreen;