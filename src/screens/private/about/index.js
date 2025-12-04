import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import {
  View,
  Text,
  ScrollView,
  Spinner,
  Button,
  Pressable,
  HStack,
  Box,
  Badge,
  Avatar,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";

import Header from "../../../components/Header";
import { getData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";
import Bug from "../../../assets/images/bug.png";
import Only from "../../../assets/images/hitron_black.png";
import NoInvites from "../../../assets/images/editable.png";
import Loading from "../../../components/Loading";

export default function About(props) {
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [token, setToken] = useState(false);
  const [data, setData] = useState([]);
  const [requestError, setRequestError] = useState(false);
  const [tab, setTab] = useState("contacts");
  const [totalPending, setTotalPending] = useState(false);
  const [invites, setInvites] = useState([]);
  const [loadingFallback, setLoadingFallback] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (userData !== null) {
      setLoadingUserData(false);
    }
  }, [userData]);

  useEffect(() => {
    async function fetchData() {
      setToken(await getData("@onlyonehitron-token"));
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (token) {
      //here
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        //here
      }
    });
    return checkScreen;
  }, [navigation, token]);

  return (
    <>
      {Platform.OS === "ios" ? (
        <View
          style={{
            backgroundColor: "#B62228",
            width: "100%",
            height: "100%",
            position: "absolute",
          }}
        ></View>
      ) : (
        false
      )}

      <SafeAreaView style={styles.container}>
        {loadingUserData ? (
          <>
            <View style={{ flex: 1 }}>
              <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                bg="white"
              ></ScrollView>
            </View>
          </>
        ) : (
          <>
            <View style={{ flex: 1 }} bg="white">
              <Header data={userData} bg={"white"} />
              <Loading visible={loadingFallback} />

              <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white">
                <View
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexDirection: "column",
                  }}
                >
                  <View>
                    <Image
                      source={Only}
                      style={{ width: 250, resizeMode: "contain", height: 80, marginTop: 20 }}
                    />
                  </View>

                  <View style={{ padding: 20 }}>
                    <Text
                      color={"black"}
                      fontWeight={"bold"}
                      textAlign={"center"}
                      fontSize={18}
                    >
                      Sobre
                    </Text>

                    <Text color={"black"} mt="5">
                      Nossa empresa atua no mercado de robótica realizando
                      projetos de automação de residências, escritórios e
                      condomínios. Produzimos soluções que trazem segurança,
                      economia e facilidade para o dia a dia.
                    </Text>

                    <Text color={"black"} mt="5">
                      Temos a missão de levar a nossos clientes tudo o que há em
                      matéria de gestão de energia combinado com o melhor
                      pós-venda.
                    </Text>

                    <Text
                      color={"white"}
                      fontWeight={"bold"}
                      textAlign={"center"}
                      fontSize={18}
                      mt="5"
                    >
                      Principais vantagens da automação
                    </Text>

                    <Text color={"black"} mt="5">
                      Em primeiro lugar destaca-se a segurança como um dos
                      grandes benefícios desse investimento. Com a automação
                      residencial você pode desligar ou acionar qualquer
                      equipamento da sua casa de onde você estiver.{`\n`}
                      Compatível com Alexa.
                    </Text>

                    <Text color={"black"} mt="5">
                      Nada melhor do que a comodidade de abrir portas e portões
                      à distância sem precisar sair do local onde se está.
                    </Text>

                    <Text color={"black"} mt="5">
                      Quem nunca esqueceu a luz da sala acesa ou um equipamento
                      ligado quando foi dormir ou viajar? Esse tipo de problema
                      pode ser evitado com a possibilidade de predeterminação
                      dos horários em que os equipamentos serão ligados ou
                      apagados.
                    </Text>
                  </View>
                </View>
              </ScrollView>
            </View>
          </>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  loadingContainer: {
    marginTop: 20,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataContainer: {
    height: 200,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataContacts: {
    height: 300,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataImage: {
    resizeMode: "contain",
    width: 250,
  },

  noContacts: {
    resizeMode: "contain",
    width: 250,
  },

  noDataCard: {
    margin: 20,
    borderRadius: 20,
  },

  noDataTitleContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },

  buttonContainer: {
    marginLeft: 20,
    marginRight: 20,
  },

  flexRow: {
    marginBottom: 70,
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
    marginLeft: 20,
    marginRight: 20,
  },

  deviceItem: {
    width: "100%",
    margin: "1%",
    minHeight: 70,
  },
});
