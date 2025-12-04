import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Spinner, Box, Avatar } from "native-base";
import Header from "../../../components/Header";
import { MaterialIcons } from "@expo/vector-icons";

import { getData } from "../../../functions/Storage";
import { useNavigation } from "@react-navigation/native";
import { Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { endPoint } from "../../../constants/default";

export default function Notifications(props) {
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(false);
  const [data, setData] = useState([]);
  const [requestError, setRequestError] = useState(false);
  const [loadingFallback, setLoadingFallback] = useState(false);
  const [notificationList, setNotificationList] = useState([]);
  const [blockFeedback, setBlockFeedback] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);
  const [page, setPage] = useState(false);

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
      getNotifications();
    }
  }, [token]);

  const getNotifications = async (page) => {
    setLoadingReports(true);

    try {
      const response = await axios.get(
        endPoint +
          `/api/v1/private/notifications/?&limit=10&page=${page}&limit=20`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotificationList((old) => [...old, ...response.data.data]);

      if (!response.data.next_page_url) {
        setBlockFeedback(true);
      }
    } catch (error) {
      console.log(error.response);
    }

    setLoadingReports(false);
    setLoading(false);
  };

  const loadMore = () => {
    getNotifications(page + 1);
  };

  const isCloseToBottom = ({
    layoutMeasurement,
    contentOffset,
    contentSize,
  }) => {
    const paddingToBottom = 50;
    return (
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom
    );
  };

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        setNotificationList([]);
        getNotifications(1, token);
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
          <View style={{ flex: 1 }}>
            <Header data={userData} />
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              bg="gray.600"
            ></ScrollView>
          </View>
        ) : (
          <>
            <View style={{ flex: 1 }}>
              <Header data={userData} />

              <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white">
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <Spinner
                      accessibilityLabel="Loading..."
                      color="#B62228"
                      size="lg"
                    />
                    <Text color={" Status:"}>Carregando...</Text>
                  </View>
                ) : (
                  <>
                    <ScrollView
                      style={styles.modalScrollview}
                      onScroll={({ nativeEvent }) => {
                        if (isCloseToBottom(nativeEvent)) {
                          loadMore();
                        }
                      }}
                      scrollEventThrottle={400}
                    >
                      {notificationList.length > 0 &&
                        notificationList.map((row, index) => {
                          return (
                            <View key={index} style={{ margin: 5 }}>
                              <Box
                                style={{
                                  borderWidth: 1,
                                  borderColor: "#DDD",
                                  margin: 5,
                                  borderRadius: 5,
                                }}
                              >
                                <View
                                  style={{
                                    display: "flex",
                                    flexDirection: "row",
                                    minHeight: 60,
                                  }}
                                >
                                  <View
                                    style={{
                                      width: "15%",
                                      justifyContent: "center",
                                      alignItems: "center",
                                    }}
                                  >
                                    <Avatar
                                      bg={
                                        row?.data?.alert
                                          ? "red.500"
                                          : "cyan.500"
                                      }
                                      mr="1"
                                      size={8}
                                    >
                                      <MaterialIcons
                                        name={
                                          row?.data?.alert ? "warning" : "info"
                                        }
                                        size={15}
                                        color="black"
                                      />
                                    </Avatar>
                                  </View>
                                  <View
                                    style={{
                                      width: "85%",
                                      justifyContent: "center",
                                      display: "flex",
                                      flexDirection: "row",
                                    }}
                                  >
                                    <View
                                      style={{
                                        justifyContent: "center",
                                        alignItems: "flex-start",
                                        width: "60%",
                                      }}
                                    >
                                      <Text
                                        color="black"
                                        fontWeight={"500"}
                                        fontSize={12}
                                        mr="2"
                                      >{`${row?.data?.device} ${
                                        row?.data?.feed_name
                                          ? ` - ` + row?.data?.feed_name
                                          : ""
                                      }`}</Text>
                                      <Text
                                        color="black"
                                        fontWeight={"500"}
                                        fontSize={12}
                                        mr="2"
                                      >
                                        {row?.body}
                                      </Text>
                                    </View>

                                    <View
                                      style={{
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        width: "40%",
                                      }}
                                    >
                                      <Text
                                        color="black"
                                        fontWeight={"400"}
                                        fontSize={12}
                                        mr="2"
                                      >
                                        {row?.created_at}
                                      </Text>
                                    </View>
                                  </View>
                                </View>
                              </Box>
                            </View>
                          );
                        })}

                      {loadingReports ? (
                        <View style={styles.loadingContainer}>
                          <Spinner
                            accessibilityLabel="Loading..."
                            color="green.500"
                            size="lg"
                          />
                          <Text color={"white"}>Carregando...</Text>
                        </View>
                      ) : (
                        <></>
                      )}
                    </ScrollView>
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
});
