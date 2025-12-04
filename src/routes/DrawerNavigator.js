import React from "react"

import { createDrawerNavigator } from "@react-navigation/drawer"


import BottomTabNavigator from "./BottomTabNavigator"
import {
    DeviceStackNavigator,
    ContactsStackNavigator,
    NotificationsStackNavigator,
    AboutStackNavigator,
    ProfileStackNavigator,
    FaqStackNavigator,
    ReportsStackNavigator,
    AmbientStackNavigator,
    DeviceFormStackNavigator,
    EditDeviceFormStackNavigator,
    OpenAmbientStackNavigator,
    NewAmbientStackNavigator,
    EditAmbientStackNavigator,
    CreateInviteStackNavigator,
    ListInvitesStackNavigator,
    ListSchedulesStackNavigator,
    CreateSchedulesStackNavigator,
    GroupsStackNavigator,
    CreateGroupStackNavigator,
    EditGroupStackNavigator
} from "./StackNavigator"

import DrawerContent from './DrawerContent'

const Drawer = createDrawerNavigator()

export default DrawerNavigator = (props) => {

    return (
        <Drawer.Navigator
            drawerContent={props => <DrawerContent {...props} />}
        >
            <Drawer.Screen name="HomeStackNavigator" component={BottomTabNavigator} initialParams={{ screen: 'BottomHome' }} options={{ headerShown: false }} />
            <Drawer.Screen name="DeviceStackNavigator" component={DeviceStackNavigator} options={{ headerShown: false }} />
            <Drawer.Screen name="ContactsStackNavigator" component={ContactsStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="NotificationsStackNavigator" component={NotificationsStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="ProfileStackNavigator" component={ProfileStackNavigator} options={{ title: '', headerShown: false }}/>
            <Drawer.Screen name="AboutStackNavigator" component={AboutStackNavigator} options={{ title: '', headerShown: false }}/>
            <Drawer.Screen name="FaqStackNavigator" component={FaqStackNavigator} options={{ title: '', headerShown: false }}/>
            <Drawer.Screen name="AmbientStackNavigator" component={AmbientStackNavigator} options={{title: '', headerShown: false }} />
            <Drawer.Screen name="DeviceFormStackNavigator" component={DeviceFormStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="EditDeviceFormStackNavigator" component={EditDeviceFormStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="NewAmbientStackNavigator" component={NewAmbientStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="EditAmbientStackNavigator" component={EditAmbientStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="OpenAmbientStackNavigator" component={OpenAmbientStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="ReportsStackNavigator" component={ReportsStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="CreateInviteStackNavigator" component={CreateInviteStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="ListInvitesStackNavigator" component={ListInvitesStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="ListSchedulesStackNavigator" component={ListSchedulesStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="CreateSchedulesStackNavigator" component={CreateSchedulesStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="GroupsStackNavigator" component={GroupsStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="CreateGroupStackNavigator" component={CreateGroupStackNavigator} options={{ title: '', headerShown: false }} />
            <Drawer.Screen name="EditGroupStackNavigator" component={EditGroupStackNavigator} options={{ title: '', headerShown: false }} />
        </Drawer.Navigator>
    )
}
