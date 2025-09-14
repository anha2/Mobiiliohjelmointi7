import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, TextInput, Button, ActivityIndicator, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from "react-native";
import { Picker } from "@react-native-picker/picker";

const API_KEY = "rY0XFapVHF5xtrRQ8YmtYqk9zcA6xp3Z";

export default function App() {
  const [vaihtokurssi, setVaihtokurssi] = useState({});
  const [valuutta, setValuutta] = useState("");
  const [summa, setSumma] = useState("");
  const [tulos, setTulos] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://api.apilayer.com/exchangerates_data/latest?base=EUR", {
      headers: {
        apikey: API_KEY,
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setVaihtokurssi(data.rates);
        setValuutta(Object.keys(data.rates)[0]);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Fetch error:", error);
        setLoading(false);
      });
  }, []);

  const muunnaEuroiksi = () => {
    if (!summa || isNaN(summa)) {
      setTulos("Syötä luku");
      return;
    }

    const kurssi = vaihtokurssi[valuutta];
    if (!kurssi) return;

    const euroiksi = parseFloat(summa) / kurssi;
    setTulos(`${parseFloat(summa)} ${valuutta} = ${euroiksi.toFixed(2)} EUR`);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
        <Text>Haetaan valuuttakursseja...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          {tulos && <Text style={styles.result}>{tulos}</Text>}

          <View style={styles.row}>
            <TextInput style={styles.syote} placeholder="Summa" keyboardType="numeric" value={summa} onChangeText={setSumma} />

            <Picker selectedValue={valuutta} onValueChange={(itemValue) => setValuutta(itemValue)} style={styles.picker}>
              {Object.keys(vaihtokurssi).map((currency) => (
                <Picker.Item key={currency} label={currency} value={currency} />
              ))}
            </Picker>
          </View>

          <Button title="Convert" onPress={muunnaEuroiksi} />

          <StatusBar style="auto" />
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  syote: {
    width: 100,
    borderBottomWidth: 1,
    fontSize: 16,
    marginRight: 10,
    textAlign: "center",
  },
  picker: {
    width: 120,
  },
  tulos: {
    fontSize: 20,
    marginTop: 20,
    fontWeight: "bold",
  },
});
