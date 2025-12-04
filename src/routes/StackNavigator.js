import * as React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import HomeScreen from './../screens/private/home'
import DevicesScreen from './../screens/private/devices'
import AboutScreen from './../screens//private/about'
import ContactsScreen from './../screens/private/contacts'
import NotificationsScreen from './../screens/private/notifications'
import ProfileScreen from './../screens/private/profile'
import FaqScreen from './../screens/private/faq'
import ReportsScreen from './../screens/private/reports'
import DeviceFormScreen from './../screens/private/devices/device_form'
import EditDeviceFormScreen from './../screens/private/devices/device_form/edit'
import EditAmbientFormScreen from './../screens/private/ambients/edit'
import OpenAmbientScreen from './../screens/private/home/ambient_dashboard/index'
import AmbientScreen from './../screens/private/ambients'
import NewAmbientScreen from './../screens/private/ambients/new'
import CreateInviteScreen from './../screens/private/contacts/newInvite'
import ListInvitesScreen from './../screens/private/contacts/listInvites'
import ListSchedulesScreen from './../screens/private/schedules/index'
import CreateSchedulesScreen from './../screens/private/schedules/new'
import GroupScreen from './../screens/private/groups/index'
import NewGroupScreen from './../screens/private/groups/new'
import EditGroupScreen from './../screens/private/groups/edit'


const Stack = createNativeStackNavigator()

const MainStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    title: 'Início',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const DeviceStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Devices"
                component={DevicesScreen}
                options={{
                    title: 'Devices',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const AboutStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="About"
                component={AboutScreen}
                options={{
                    title: 'About',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const ContactsStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Contacts"
                component={ContactsScreen}
                options={{
                    title: 'Contacts',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const NotificationsStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Notifications"
                component={NotificationsScreen}
                options={{
                    title: 'Notifications',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const ProfileStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    title: 'Profile',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const FaqStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Faq"
                component={FaqScreen}
                options={{
                    title: 'Faq',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const AmbientStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Ambientes"
                component={AmbientScreen}
                options={{
                    title: 'Ambientes',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const DeviceFormStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="DeviceFormScreen"
                component={DeviceFormScreen}
                options={{
                    title: 'DeviceFormScreen',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const EditDeviceFormStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="EditDeviceFormScreen" component={EditDeviceFormScreen} options={{ title: 'EditDeviceFormScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const EditAmbientStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="EditAmbientFormScreen" component={EditAmbientFormScreen} options={{ title: 'EditAmbientFormScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const NewAmbientStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="NewAmbientScreen" component={NewAmbientScreen} options={{ title: 'NewAmbientScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const OpenAmbientStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="OpenAmbientScreen"
                component={OpenAmbientScreen}
                options={{
                    title: 'OpenAmbientScreen',
                    headerShown: false
                }}
                initialParams={params}
            />
        </Stack.Navigator>
    )
}

const ReportsStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Reports"
                component={ReportsScreen}
                options={{
                    title: 'Faq',
                    headerShown: false
                }}
            />
        </Stack.Navigator>
    )
}

const CreateInviteStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="CreateInviteScreen" component={CreateInviteScreen} options={{ title: 'CreateInviteScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const ListInvitesStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="ListInvitesScreen" component={ListInvitesScreen} options={{ title: 'ListInvitesScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const ListSchedulesStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="ListSchedulesScreen" component={ListSchedulesScreen} options={{ title: 'ListSchedulesScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const CreateSchedulesStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="CreateSchedulesScreen" component={CreateSchedulesScreen} options={{ title: 'CreateSchedulesScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const GroupsStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="GroupScreen" component={GroupScreen} options={{ title: 'GroupScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}
const CreateGroupStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="NewGroupScreen" component={NewGroupScreen} options={{ title: 'NewGroupScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}

const EditGroupStackNavigator = ({ route: { params } }) => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="EditGroupScreen" component={EditGroupScreen} options={{ title: 'EditGroupScreen', headerShown: false }} initialParams={params} />
        </Stack.Navigator>
    )
}


export {
    GroupsStackNavigator,
    CreateGroupStackNavigator,
    EditGroupStackNavigator,
    MainStackNavigator,
    DeviceStackNavigator,
    AboutStackNavigator,
    ContactsStackNavigator,
    NotificationsStackNavigator,
    ProfileStackNavigator,
    FaqStackNavigator,
    ReportsStackNavigator,
    AmbientStackNavigator,
    DeviceFormStackNavigator,
    OpenAmbientStackNavigator,
    EditDeviceFormStackNavigator,
    NewAmbientStackNavigator,
    EditAmbientStackNavigator,
    CreateInviteStackNavigator,
    ListInvitesStackNavigator,
    ListSchedulesStackNavigator,
    CreateSchedulesStackNavigator
}