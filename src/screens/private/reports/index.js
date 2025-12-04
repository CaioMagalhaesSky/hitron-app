import React, { useEffect, useState } from "react";
import { View, Text } from "native-base";
import Header from "../../../components/Header";

import { getData } from "../../../functions/Storage";

export default function Reports(props) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (userData !== null) {
      setLoading(false);
    }
  }, [userData]);

  return (
    <>
      {loading ? (
        <></>
      ) : (
        <>
          <Header data={userData} />

          <View
            bg="gray.700"
            style={{
              minHeight: "100%",
            }}
          >
            <Text color={"white"}>Reports</Text>
          </View>
        </>
      )}
    </>
  );
}
