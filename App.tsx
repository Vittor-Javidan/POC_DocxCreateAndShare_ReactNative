import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  copyAssetsToMockedMediaFolder,
  resetMainFolder,
  readMockFolderFiles,
  createDocxFiles,
  zipMockedFolder,
  share
} from './mocks';

export default function App() {
  return (
    <View style={styles.container}>
      <Button 
        title="Create Main Folder" 
        color="blue" 
        onPress={async () => resetMainFolder()} 
      />
      <Button
        title="Read Mock Folder Files"
        color="purple"
        onPress={async () => readMockFolderFiles()}
      />
      <Button 
        title="Copy Assets to Mocked Media Folder"
        color="green"
        onPress={async () => copyAssetsToMockedMediaFolder()}
      />
      <Button
        title="Create Docx Files"
        color="blue"
        onPress={async () => createDocxFiles()}
      />
      <Button
        title="Zip Mocked Folder"
        color="red"
        onPress={async () => zipMockedFolder()}
      />
      <Button
        title="Share Document"
        color="orange"
        onPress={async () => share()}
      />
      <StatusBar style="auto" />
    </View>
  );
}

function Button(props: {
  title: string;
  color: string;
  onPress: () => Promise<void>;
}) {
  return (
    <Pressable
      style={{
        backgroundColor: props.color,
        alignItems: 'center',
        justifyContent: 'center',
        width: "75%",
        height: 100,
      }}
      onPress={props.onPress}
    >
      <Text>{props.title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
