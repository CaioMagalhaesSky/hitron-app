import { NativeBaseProvider } from "native-base";
import React, { Fragment, useEffect, useState } from "react";
import { Platform, StatusBar } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import AuthContext from "./src/context/Auth";

import UnauthenticatedNavigation from "./src/routes/UnauthenticatedNavigation";
import AuthenticatedNavigation from "./src/routes/AuthenticatedNavigation";
import LoadingFallBack from "./src/components/LoadingFallBack";
import { storeData, getData, deleteData } from "./src/functions/Storage";

export default function App(props) {
  const [loading, setLoading] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    async function fetchToken() {
      try {
        const token = await AsyncStorage.getItem("@onlyonehitron-token");
        try {
          if (token) {
            setAuthenticated(true);
          } else {
            setAuthenticated(false);
          }
        } catch (error) {
          setAuthenticated(false);
        }
      } catch (e) {}
    }
    fetchToken();
  }, []);

  const loginUser = (token) => {
    if (token) {
      setAuthenticated(true);
    }
  };
  const storeUserData = (data) => {
    storeData("@onlyonehitron-userdata", JSON.stringify(data));
  };
  const getUserData = () => {
    return getData("@onlyonehitron-userdata");
  };
  const getUserToken = () => {
    return getData("@onlyonehitron-token");
  };
  const getCacheAmbients = () => {
    return getData("@onlyonehitron-ambients");
  };
  const setCacheAmbients = (ambients) => {
    storeData("@onlyonehitron-ambients", JSON.stringify(ambients));
  };
  const getHasPushNotification = () => {
    return getData("@onlyonehitron-haspushnotification");
  };
  const getApplicationCache = () => {
    return getData("@onlyonehitron-app-cache");
  };

  const logoutUser = (reload) => {
    if (reload) {
      deleteData("@onlyonehitron-ambients");
      deleteData("@onlyonehitron-token");
      deleteData("@onlyonehitron-userdata");
      deleteData("@onlyonehitron-haspushnotification");
      deleteData("@onlyonehitron-app-cache");
      setAuthenticated(false);
    } else {
      deleteData("@onlyonehitron-ambients");
      deleteData("@onlyonehitron-token");
      deleteData("@onlyonehitron-userdata");
      deleteData("@onlyonehitron-haspushnotification");
      deleteData("@onlyonehitron-app-cache");
      deleteData("@onlyonehitron-credentials");
      deleteData("@onlyonehitron-refresh");
      setAuthenticated(false);
    }
  };

  return (
    <NativeBaseProvider>
      {/* <StatusBar /> */}
      <StatusBar
        animated={true}
        backgroundColor="#18181b"
        barStyle={Platform.OS === "ios" ? "dark-content" : "dark-content"}
        translucent={Platform.OS === "ios" ? true : false}
      />

      <AuthContext.Provider
        value={{
          loginUser,
          logoutUser,
          storeUserData,
          getUserData,
          getUserToken,
          getCacheAmbients,
          setCacheAmbients,
          getApplicationCache,
          getHasPushNotification,
        }}
      >
        {loading ? (
          <LoadingFallBack />
        ) : authenticated ? (
          <AuthenticatedNavigation {...props} />
        ) : (
          <UnauthenticatedNavigation {...props} />
        )}
      </AuthContext.Provider>
    </NativeBaseProvider>
  );
}
