import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Spinner,
  VStack,
  FormControl,
  Input,
  Button,
  Select,
  Box,
  CheckIcon,
  useToast,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Image, Platform, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";

import Header from "../../../components/Header";
import { getData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";
import { DefaultToast } from "../../../components/CustomToast";
import Bug from "../../../assets/images/bug.png";

export default function InviteForm({ route }) {
  const toast = useToast();
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingData, setLoadingData] = useState(true);
  const [token, setToken] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [formData, setData] = useState({});
  const [loadingForm, setLoadingForm] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (userData !== null) {
      setLoading(false);
      setLoadingData(false);
    }
  }, [userData]);

  useEffect(() => {
    async function fetchData() {
      setToken(await getData("@onlyonehitron-token"));
    }

    fetchData();
  }, []);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        setLoadingForm(false);
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const validate = () => {
    if (formData.email === undefined) {
      return false;
    } else if (formData.email.length < 3) {
      return false;
    }

    if (formData.description === undefined) {
      return false;
    } else if (formData.description.length < 3) {
      return false;
    }

    return true;
  };

  const onSubmit = () => {
    validate()
      ? submitForm()
      : toast.show({
          render: () => {
            return (
              <DefaultToast
                title="Erro ao enviar formulário"
                description="Verifique os campos e tente novamente"
                status="danger"
              />
            );
          },
        });
  };

  const submitForm = async () => {
    setLoadingForm(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.post(
        endPoint + "/api/v1/private/contacts/invites/create-invite",
        {
          from: userData.email,
          to: formData.email,
          description: formData.description,
        },
        config
      );

      navigation.navigate("ContactsStackNavigator");

      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Convite enviado"
              description="Convite enviado com sucesso"
              status="success"
            />
          );
        },
      });
    } catch (error) {
      setLoadingForm(false);
      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Erro ao enviar formulário"
              description="Não foi possível processar os dados enviados"
              status="danger"
            />
          );
        },
      });
    }
  };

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
        {loading ? (
          <View style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              bg="gray.700"
            ></ScrollView>
          </View>
        ) : (
          <>
            <View style={{ flex: 1 }}>
              <Header data={userData} bg={"#ccc"} />

              <View bg="gray.300" style={styles.headerBackContainer}>
                <View style={styles.headerBack}>
                  <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation.navigate("BottomContacts")}
                  >
                    <View>
                      <MaterialIcons
                        name="chevron-left"
                        size={20}
                        color={"black"}
                      />
                    </View>
                    <View>
                      <Text color={"black"}>Voltar</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
                bg="white"
              >
                {loadingData ? (
                  <View style={styles.loadingContainer}>
                    <Spinner
                      accessibilityLabel="Loading..."
                      color="#000000"
                      size="lg"
                    />
                    <Text color={"black"}>Carregando...</Text>
                  </View>
                ) : (
                  <>
                    {requestError ? (
                      <>
                        <View style={styles.noDataCard} bg={"gray.300"}>
                          <View style={styles.noDataContainer}>
                            <Image source={Bug} style={styles.noDataImage} />
                          </View>

                          <View style={styles.noDataTitleContainer}>
                            <Text
                              color={"black"}
                              fontWeight={"bold"}
                              fontSize={15}
                            >
                              Encontramos um erro!
                            </Text>

                            <Text
                              color={"black"}
                              fontWeight={"400"}
                              fontSize={13}
                              textAlign={"center"}
                              mt="1"
                            >
                              Não foi possível concluir solicitação. {"\n"}{" "}
                              Estamos corrigindo o mais rápido possível.
                            </Text>
                          </View>
                        </View>
                      </>
                    ) : (
                      <>
                        <View style={styles.formContainer}>
                          <View style={styles.titleContainer}>
                            <MaterialIcons
                              name="add-box"
                              size={15}
                              color={"black"}
                            />
                            <Text
                              color={"black"}
                              fontWeight={"bold"}
                              fontSize={14}
                              ml="2"
                            >
                              Cadastro de contato
                            </Text>
                          </View>

                          <VStack width="100%">
                            <FormControl isRequired>
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                E-mail do contato
                              </FormControl.Label>

                              <Input
                                height={12}
                                color={"black"}
                                placeholder="Informe o email do contato que deseja adicionar"
                                onChangeText={(value) =>
                                  setData({
                                    ...formData,
                                    email: value,
                                  })
                                }
                              />
                            </FormControl>

                            <FormControl mt="5">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Mensagem
                              </FormControl.Label>

                              <Input
                                height={12}
                                color={"black"}
                                placeholder="..."
                                onChangeText={(value) =>
                                  setData({
                                    ...formData,
                                    description: value,
                                  })
                                }
                              />
                            </FormControl>

                            <Button
                              disabled={loadingForm}
                              onPress={onSubmit}
                              mt="8"
                              colorScheme="red"
                            >
                              {loadingForm ? (
                                <Spinner
                                  color="white"
                                  accessibilityLabel="Loading posts"
                                  size="sm"
                                />
                              ) : (
                                <> Cadastrar novo contato </>
                              )}
                            </Button>
                          </VStack>
                        </View>
                      </>
                    )}
                  </>
                )}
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

  headerBackContainer: {
    height: 40,
    disabled: "flex",
    flexDirection: "row",
  },

  headerBack: {
    width: "20%",
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
  },

  backBtn: {
    alignItems: "center",
    display: "flex",
    flexDirection: "row",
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

  noDataImage: {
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

  formContainer: {
    marginTop: 20,
    marginLeft: 20,
    marginRight: 20,
  },

  titleContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
});
