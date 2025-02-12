declare module 'react-native-syntax-highlighter' {
  import { StyleProp, TextStyle } from 'react-native';
  
  interface SyntaxHighlighterProps {
    language?: string;
    style?: any;
    customStyle?: StyleProp<TextStyle>;
    fontSize?: number;
    highlighter?: string;
    children: string;
  }

  export default function SyntaxHighlighter(props: SyntaxHighlighterProps): JSX.Element;
}

declare module 'react-syntax-highlighter/dist/esm/styles/hljs' {
  const styles: {
    atomOneDark: any;
    // 添加其他样式如果需要
  };
  export const { atomOneDark } = styles;
} 