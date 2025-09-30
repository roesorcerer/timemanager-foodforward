import React from "react";
import { View, Text } from "react-native";
import { timeCardsStyles } from "@/styles/timeCardsStyles";

// Placeholder screen for third tab in TimeCardsScreen
const Screen3 = () => {
  return (
    <View style={timeCardsStyles.centerContainer}>
      <Text style={timeCardsStyles.placeholderText}>Screen3</Text>
    </View>
  );
};

export default Screen3;
