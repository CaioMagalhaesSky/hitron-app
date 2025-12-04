import React, { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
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
import NoDevices from "../../../assets/images/team_up.png";
import NoInvites from "../../../assets/images/editable.png";
import Loading from "../../../components/Loading";

export default function Contacts(props) {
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
      getContacts();
      getInvites();
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        getContacts();
        getInvites();
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const getContacts = async () => {
    setLoading(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        endPoint + "/api/v1/private/contacts/list",
        config
      );
      // console.log(response.data);
      setRequestError(false);
      setData(response.data);
    } catch (error) {
      setRequestError(true);
    }

    setLoading(false);
  };

  const getInvites = async () => {
    setLoading(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        `${endPoint}/api/v1/private/contacts/invites/list-invites?status=Pending`,
        config
      );

      setRequestError(false);

      setInvites(response.data);

      setTotalPending(response.data.length);
    } catch (error) {
      setRequestError(true);
    }

    setLoading(false);
  };

  const updateInvite = async (row, status) => {
    setLoadingFallback(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.post(
        `${endPoint}/api/v1/private/contacts/invites/update-invite/${row.id}`,
        {
          status: status,
          id_invite: row.id,
        },
        config
      );

      getInvites();
      getContacts();
    } catch (error) {
      console.log(error.response);
    }

    setLoadingFallback(false);
  };

  const callDeleteContact = (row) => {
    Alert.alert(
      "Excluir contato",
      "Tem certeza que deseja excluir este contato?",
      [
        {
          text: "Não",
          style: "cancel",
        },
        {
          text: "Sim",
          onPress: () => deleteContact(row),
        },
      ]
    );
  };

  const deleteContact = async (row) => {
    setLoadingFallback(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.delete(
        `${endPoint}/api/v1/private/contacts/${row.id}`,
        config
      );

      getContacts();
    } catch (error) {
      console.log(error);
    }
    setLoadingFallback(false);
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
        {loadingUserData ? (
          <View style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              bg="#B62228"
            ></ScrollView>
          </View>
        ) : (
          <>
            <View style={{ flex: 1 }} bg="white">
              <Header data={userData} bg={"white"} />
              <Loading visible={loadingFallback} />

              <HStack
                space={2}
                justifyContent="center"
                style={{ margin: 10 }}
                bg="white"
              >
                <Pressable
                  h="10"
                  w={"50%"}
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 6,
                  }}
                  onPress={() => setTab("contacts")}
                  bg={tab === "contacts" ? "blue.600" : "blue.300"}
                >
                  <Text
                    color={tab === "contacts" ? "white" : "black"}
                    fontWeight={tab === "contacts" ? "bold" : "normal"}
                  >
                    Contatos
                  </Text>
                </Pressable>

                <Pressable
                  h="10"
                  w={"50%"}
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 6,
                  }}
                  onPress={() => setTab("invites")}
                  bg={tab === "invites" ? "blue.600" : "blue.300"}
                >
                  <Text
                    color={tab === "invites" ? "white" : "black"}
                    fontWeight={tab === "invites" ? "bold" : "normal"}
                  >
                    Convites &nbsp;
                    {totalPending > 0 ? (
                      <>
                        <Badge
                          colorScheme="danger"
                          rounded="full"
                          mb={-4}
                          mr={-4}
                          ml={5}
                          zIndex={1}
                          variant="solid"
                          alignSelf="flex-end"
                          _text={{
                            fontSize: 10,
                          }}
                        >
                          {totalPending}
                        </Badge>
                      </>
                    ) : (
                      <></>
                    )}
                  </Text>
                </Pressable>
              </HStack>

              <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white">
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <Spinner
                      accessibilityLabel="Loading..."
                      color="#B62228"
                      size="lg"
                    />
                    <Text color={"white"}>Carregando...</Text>
                  </View>
                ) : (
                  <>
                    {tab === "contacts" ? (
                      <>
                        {requestError ? (
                          <>
                            <View style={styles.noDataCard} bg={"gray.300"}>
                              <View style={styles.noDataContainer}>
                                <Image
                                  source={Bug}
                                  style={styles.noDataImage}
                                />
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
                        ) : data.length === 0 ? (
                          <>
                            <View style={styles.noDataCard} bg={"gray.300"}>
                              <View style={styles.noDataContacts}>
                                <Image
                                  source={NoDevices}
                                  style={styles.noContacts}
                                />
                              </View>

                              <View style={styles.noDataTitleContainer}>
                                <Text
                                  color={"black"}
                                  fontWeight={"bold"}
                                  fontSize={15}
                                >
                                  Nenhum contato localizado.
                                </Text>

                                <Text
                                  color={"wblackhite"}
                                  fontWeight={"400"}
                                  fontSize={13}
                                  textAlign={"center"}
                                  mt="1"
                                >
                                  Selecione a opção abaixo e siga as intruções{" "}
                                  {"\n"} para cadastrar um novo contato.
                                </Text>
                              </View>
                            </View>

                            <View style={styles.buttonContainer}>
                              <Button
                                mt="2"
                                colorScheme="blue"
                                leftIcon={
                                  <MaterialIcons
                                    name={"add-circle"}
                                    size={20}
                                    color="white"
                                  />
                                }
                                onPress={() =>
                                  navigation.navigate(
                                    "CreateInviteStackNavigator"
                                  )
                                }
                              >
                                Cadastrar novo contato
                              </Button>
                            </View>

                            <View style={{ height: 300 }}></View>
                          </>
                        ) : (
                          <>
                            <View style={styles.buttonContainer}>
                              <Button
                                mt="2"
                                colorScheme="orange"
                                leftIcon={
                                  <MaterialIcons
                                    name={"add-circle"}
                                    size={20}
                                    color="white"
                                  />
                                }
                                onPress={() =>
                                  navigation.navigate(
                                    "CreateInviteStackNavigator"
                                  )
                                }
                              >
                                Cadastrar novo contato
                              </Button>
                            </View>

                            <View style={styles.flexRow}>
                              {data?.map((row, index) => {
                                return (
                                  <Pressable
                                    bg="gray.300"
                                    borderColor="muted.800"
                                    rounded="8"
                                    shadow={3}
                                    key={index}
                                    style={styles.deviceItem}
                                    onLongPress={() => callDeleteContact(row)}
                                  >
                                    <Box>
                                      <View
                                        style={{
                                          display: "flex",
                                          flexDirection: "row",
                                          minHeight: 70,
                                        }}
                                      >
                                        <View
                                          style={{
                                            width: "20%",
                                            justifyContent: "center",
                                            alignItems: "center",
                                          }}
                                        >
                                          <Avatar
                                            bg="purple.500"
                                            mr="1"
                                            size={7}
                                          >
                                            {row.to.name[0]}
                                          </Avatar>
                                        </View>
                                        <View
                                          style={{
                                            width: "80%",
                                            justifyContent: "center",
                                          }}
                                        >
                                          <Text
                                            color="black"
                                            fontWeight={"bold"}
                                            fontSize={15}
                                          >
                                            {row.to.name}
                                          </Text>
                                          <Text
                                            color="black"
                                            fontWeight={"normal"}
                                            fontSize={13}
                                          >
                                            Email: {row.to.email}
                                          </Text>
                                          <Text color="black">
                                            Status: {row.status.name}{" "}
                                          </Text>
                                        </View>
                                      </View>
                                    </Box>
                                  </Pressable>
                                );
                              })}
                            </View>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        {/* INVITES */}
                        {invites.length === 0 ? (
                          <>
                            <View style={styles.noDataCard} bg={"gray.300"}>
                              <View style={styles.noDataContacts}>
                                <Image
                                  source={NoInvites}
                                  style={styles.noContacts}
                                />
                              </View>

                              <View style={styles.noDataTitleContainer}>
                                <Text
                                  color={"black"}
                                  fontWeight={"bold"}
                                  fontSize={15}
                                >
                                  Nenhum convite pendente
                                </Text>

                                <Text
                                  color={"black"}
                                  fontWeight={"400"}
                                  fontSize={13}
                                  textAlign={"center"}
                                  mt="1"
                                >
                                  Quando voce receber um convites {"\n"} vamos
                                  exibi-lo aqui.
                                </Text>
                              </View>
                            </View>
                          </>
                        ) : (
                          <>
                            <View style={styles.flexRow}>
                              {invites.map((row, index) => {
                                return (
                                  <Pressable
                                    bg="gray.300"
                                    borderColor="muted.800"
                                    rounded="8"
                                    shadow={3}
                                    key={index}
                                    style={styles.deviceItem}
                                  >
                                    <Box>
                                      <View
                                        style={{
                                          display: "flex",
                                          flexDirection: "row",
                                        }}
                                      >
                                        <View
                                          style={{
                                            width: "100%",
                                            justifyContent: "center",
                                            margin: 10,
                                          }}
                                        >
                                          <Text
                                            color="black"
                                            fontWeight={"bold"}
                                            fontSize={15}
                                          >
                                            De: {row.from}
                                          </Text>
                                          <Text color="black">
                                            Status: {row.status}{" "}
                                          </Text>
                                          <Text color="black">
                                            Mensagem: {row.description}{" "}
                                          </Text>
                                          <Text color="black">
                                            Data: {row.created_at}
                                          </Text>

                                          <View
                                            style={{
                                              display: "flex",
                                              flexDirection: "row",
                                              justifyContent: "center",
                                            }}
                                            mt={5}
                                          >
                                            <Pressable
                                              onPress={() =>
                                                updateInvite(row, "Accept")
                                              }
                                              style={{
                                                width: "40%",
                                                borderRadius: 6,
                                                marginRight: 10,
                                                display: "flex",
                                                justifyContent: "center",
                                                alignItems: "center",
                                                flexDirection: "row",
                                              }}
                                              h={"10"}
                                              bg={"green.600"}
                                            >
                                              <Text
                                                color={"white"}
                                                textAlign={"center"}
                                              >
                                                Aceitar &nbsp;
                                              </Text>
                                              <MaterialIcons
                                                name={"check"}
                                                size={20}
                                                color="white"
                                              />
                                            </Pressable>

                                            <Pressable
                                              onPress={() =>
                                                updateInvite(row, "Reprove")
                                              }
                                              style={{
                                                width: "40%",
                                                borderRadius: 6,
                                                marginRight: 10,
                                                display: "flex",
                                                justifyContent: "center",
                                                alignItems: "center",
                                                flexDirection: "row",
                                              }}
                                              h={"10"}
                                              bg={"error.600"}
                                            >
                                              <Text
                                                color={"white"}
                                                textAlign={"center"}
                                              >
                                                Recusar &nbsp;
                                              </Text>
                                              <MaterialIcons
                                                name={"close"}
                                                size={20}
                                                color="white"
                                              />
                                            </Pressable>
                                          </View>
                                        </View>
                                      </View>
                                    </Box>
                                  </Pressable>
                                );
                              })}
                            </View>
                          </>
                        )}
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
    minHeight: 300,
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
    height: 250,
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
