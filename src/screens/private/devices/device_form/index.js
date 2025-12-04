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
import Header from "../../../../components/Header";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { Image, Platform, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Masks, useMaskedInputProps } from "react-native-mask-input";

import { getData } from "../../../../functions/Storage";
import { endPoint } from "../../../../constants/default";
import Bug from "../../../../assets/images/bug.png";
import { DefaultToast } from "../../../../components/CustomToast";

export default function DeviceForm({ route }) {
  const toast = useToast();

  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingData, setLoadingData] = useState(true);
  const [token, setToken] = useState(false);
  const [deviceType, setDeviceType] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [formData, setData] = useState({});
  const [loadingForm, setLoadingForm] = useState(false);
  const [deviceId, setDeviceId] = useState(false);
  const [macAddress, setMacAddress] = useState(false);

  const maskedInputProps = useMaskedInputProps({
    value: macAddress,
    onChangeText: setMacAddress,
    mask: [
      /[a-zA-Z0-9]/,
      /[a-zA-Z0-9]/,
      ":",
      /[a-zA-Z0-9]/,
      /[a-zA-Z0-9]/,
      ":",
      /[a-zA-Z0-9]/,
      /[a-zA-Z0-9]/,
      ":",
      /[a-zA-Z0-9]/,
      /[a-zA-Z0-9]/,
      ":",
      /[a-zA-Z0-9]/,
      /[a-zA-Z0-9]/,
      ":",
      /[a-zA-Z0-9]/,
      /[a-zA-Z0-9]/,
    ],
  });

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
      setMacAddress("");
      setData({
        ...formData,
        mac_address: "",
        device_type_id: false,
      });
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (userData !== null) {
      setLoading(false);
      setMacAddress("");
      setData({
        ...formData,
        mac_address: "",
        device_type_id: false,
      });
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
      //load params
      startForm();
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        //reload params
        setLoadingForm(false);
        startForm();
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const startForm = async () => {
    setLoadingData(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        endPoint + "/api/v1/private/devices/type/list",
        config
      );

      setDeviceType(response.data);
      setRequestError(false);
    } catch (error) {
      setRequestError(true);
    }

    setLoadingData(false);
  };

  const validate = () => {
    if (formData.name === undefined) {
      return false;
    } else if (formData.name.length < 3) {
      return false;
    }

    if (formData.device_type_id === undefined) {
      return false;
    }

    if (macAddress === undefined) {
      return false;
    } else if (macAddress.length !== 17) {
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
        endPoint + "/api/v1/private/devices/create",
        {
          device_type_id: formData.device_type_id,
          name: formData.name,
          mac_address: macAddress,
          distance_1: formData.distance_1 ? formData.distance_1 : false,
          height_1: formData.height_1 ? formData.height_1 : false,
          capacity_1: formData.capacity_1 ? formData.capacity_1 : false,
          distance_2: formData.distance_2 ? formData.distance_2 : false,
          height_2: formData.height_2 ? formData.height_2 : false,
          capacity_2: formData.capacity_2 ? formData.capacity_2 : false,
        },
        config
      );

      navigation.navigate("BottomDevices");

      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Dispositivo cadastrado"
              description="Dispositivo disponível para uso"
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
              bg="#B62228"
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
                    onPress={() => navigation.navigate("BottomDevices")}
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
                      color="#B62228"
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
                              Cadastro de dispositivo
                            </Text>
                          </View>

                          <VStack width="100%">
                            <FormControl isRequired>
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Name do dispositivo
                              </FormControl.Label>

                              <Input
                                height={12}
                                color={"black"}
                                placeholder="Informe o nome que será exibido no dispositivo"
                                onChangeText={(value) =>
                                  setData({
                                    ...formData,
                                    name: value,
                                  })
                                }
                              />
                            </FormControl>

                            <FormControl isRequired mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Tipo de dispositivo
                              </FormControl.Label>

                              <Box>
                                <Select
                                  height={12}
                                  accessibilityLabel="Informe um tipo"
                                  placeholder="Informe um tipo"
                                  _selectedItem={{
                                    bg: "green.600",
                                    endIcon: <CheckIcon size="5" />,
                                  }}
                                  mt={1}
                                  onValueChange={(itemValue) =>
                                    setData({
                                      ...formData,
                                      device_type_id: itemValue,
                                    })
                                  }
                                  color={"black"}
                                >
                                  {deviceType.map((row, index) => {
                                    return (
                                      <Select.Item
                                        key={index}
                                        label={row.name}
                                        value={row.id}
                                      />
                                    );
                                  })}
                                </Select>
                              </Box>
                            </FormControl>

                            {formData.device_type_id === 12 ? (
                              <>
                                <View
                                  style={{
                                    borderWidth: 1,
                                    padding: 10,
                                    margin: 10,
                                    borderRadius: 8,
                                    borderColor: "gray",
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: "black",
                                      fontWeight: "bold",
                                    }}
                                  >
                                    Caixa 1
                                  </Text>
                                  <FormControl
                                    isRequired
                                    style={{ marginTop: 10 }}
                                  >
                                    <FormControl.Label
                                      _text={{ bold: true, color: "black" }}
                                    >
                                      Capacidade em litros
                                    </FormControl.Label>

                                    <Input
                                      height={12}
                                      color={"black"}
                                      placeholder="Informe a capacidade em litros da caixa"
                                      onChangeText={(value) =>
                                        setData({
                                          ...formData,
                                          capacity_1: value,
                                        })
                                      }
                                    />
                                  </FormControl>

                                  <FormControl
                                    isRequired
                                    style={{ marginTop: 10 }}
                                  >
                                    <FormControl.Label
                                      _text={{ bold: true, color: "black" }}
                                    >
                                      Altura (cm)
                                    </FormControl.Label>

                                    <Input
                                      height={12}
                                      color={"black"}
                                      placeholder="Informe a altura em centímetros da caixa"
                                      onChangeText={(value) =>
                                        setData({
                                          ...formData,
                                          height_1: value,
                                        })
                                      }
                                    />
                                  </FormControl>

                                  <FormControl
                                    isRequired
                                    style={{ marginTop: 10 }}
                                  >
                                    <FormControl.Label
                                      _text={{ bold: true, color: "black" }}
                                    >
                                      Distância do sensor (cm)
                                    </FormControl.Label>

                                    <Input
                                      height={12}
                                      color={"black"}
                                      placeholder="Caso tenha uma distância na tampa da caixa"
                                      onChangeText={(value) =>
                                        setData({
                                          ...formData,
                                          distance_1: value,
                                        })
                                      }
                                    />
                                  </FormControl>
                                </View>

                                <View
                                  style={{
                                    borderWidth: 1,
                                    padding: 10,
                                    margin: 10,
                                    borderRadius: 8,
                                    borderColor: "gray",
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: "black",
                                      fontWeight: "bold",
                                    }}
                                  >
                                    Caixa 2
                                  </Text>
                                  <FormControl
                                    isRequired
                                    style={{ marginTop: 10 }}
                                  >
                                    <FormControl.Label
                                      _text={{ bold: true, color: "black" }}
                                    >
                                      Capacidade em litros
                                    </FormControl.Label>

                                    <Input
                                      height={12}
                                      color={"black"}
                                      placeholder="Informe a capacidade em litros da caixa"
                                      onChangeText={(value) =>
                                        setData({
                                          ...formData,
                                          capacity_2: value,
                                        })
                                      }
                                    />
                                  </FormControl>

                                  <FormControl
                                    isRequired
                                    style={{ marginTop: 10 }}
                                  >
                                    <FormControl.Label
                                      _text={{ bold: true, color: "black" }}
                                    >
                                      Altura (cm)
                                    </FormControl.Label>

                                    <Input
                                      height={12}
                                      color={"black"}
                                      placeholder="Informe a altura em centímetros da caixa"
                                      onChangeText={(value) =>
                                        setData({
                                          ...formData,
                                          height_2: value,
                                        })
                                      }
                                    />
                                  </FormControl>

                                  <FormControl
                                    isRequired
                                    style={{ marginTop: 10 }}
                                  >
                                    <FormControl.Label
                                      _text={{ bold: true, color: "black" }}
                                    >
                                      Distância do sensor (cm)
                                    </FormControl.Label>

                                    <Input
                                      height={12}
                                      color={"black"}
                                      placeholder="Caso tenha uma distância na tampa da caixa"
                                      onChangeText={(value) =>
                                        setData({
                                          ...formData,
                                          distance_2: value,
                                        })
                                      }
                                    />
                                  </FormControl>
                                </View>
                              </>
                            ) : (
                              <></>
                            )}

                            <FormControl isRequired mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Mac address
                              </FormControl.Label>

                              <Input
                                height={12}
                                color={"black"}
                                placeholder="00:00:00:00:00:00"
                                {...maskedInputProps}
                              />
                            </FormControl>

                            <Button
                              disabled={loadingForm}
                              onPress={onSubmit}
                              mt="5"
                              colorScheme="red"
                            >
                              {loadingForm ? (
                                <Spinner
                                  color="white"
                                  accessibilityLabel="Loading posts"
                                  size="sm"
                                />
                              ) : (
                                <> Cadastrar dispositivo </>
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
