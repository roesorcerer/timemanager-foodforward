import React from "react";
import { View, Text } from "react-native";
import { timeCardsStyles } from "@/styles/timeCardsStyles";

// Placeholder screen for second tab in TimeCardsScreen
const Screen2 = () => {
  return (
    <View style={timeCardsStyles.centerContainer}>
      <Text style={timeCardsStyles.placeholderText}>Screen2</Text>
    </View>
  );
};

export default Screen2;
