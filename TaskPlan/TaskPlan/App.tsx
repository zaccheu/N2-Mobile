import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MenuPrincipal from './screens/MenuPrincipal';
import Alunos from './screens/Alunos';
import Atividades from './screens/Atividades';
import NovoTrabalho from './screens/NovoTrabalho';
import Trabalhos from './screens/Trabalhos';

export type RootStackParamList = {
  MenuPrincipal: undefined;
  Alunos: undefined;
  Trabalhos: undefined;
  Atividades: {
    trabalhoId: number;
    trabalhoNome: string;
  };
  NovoTrabalho: { trabalhoId?: number } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="MenuPrincipal" screenOptions={{ headerShown: false }}>
        <Stack.Screen 
          name="MenuPrincipal" 
          component={MenuPrincipal} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen name="Alunos" component={Alunos} />
        <Stack.Screen name="Atividades" component={Atividades} />
        <Stack.Screen name="NovoTrabalho" component={NovoTrabalho} />
        <Stack.Screen name="Trabalhos" component={Trabalhos} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}