import React, { useEffect, useState } from 'react';
import { Text, ScrollView, View, StyleSheet } from 'react-native';
import RNFS from 'react-native-fs';

const LOG_FILE_PATH = `${RNFS.DocumentDirectoryPath}/key_events.csv`;

interface LogEntry {
  ts: number;
  pkg: string;
  content: string;
}

const App = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const lastLogRef = React.useRef<number>(0); // Track timestamp of last printed log

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const fileExists = await RNFS.exists(LOG_FILE_PATH);
        if (fileExists) {
          const content = await RNFS.readFile(LOG_FILE_PATH, 'utf8');
          const lines = content.trim().split('\n');
          
          const recentLogs = lines.slice(-50).map(line => {
             // Skip headers
            if (line.startsWith('timestamp,')) return null;

            // format: ts,package,"content"
            const match = line.match(/^(\d+),([^,]+),\"(.*)\"$/);
            if (match) {
              return {
                ts: parseInt(match[1]),
                pkg: match[2],
                content: match[3].replace(/""/g, '"') // Unescape quotes
              };
            }
             // Fallback for unquoted legacy lines
            const parts = line.split(',');
            if (parts.length >= 3) {
                 return { ts: parseInt(parts[0]), pkg: parts[1], content: parts.slice(2).join(',') };
            }
            return null;
          }).filter((x): x is LogEntry => x !== null);

          setLogs(recentLogs.reverse());
          
          // Stream ONLY NEW logs to Metro console
          if (recentLogs.length > 0) {
            const latest = recentLogs[recentLogs.length - 1]; // Get the absolute newest log (end of file)
            if (latest.ts > lastLogRef.current) {
               console.log(`[${new Date(latest.ts).toLocaleTimeString()}] [${latest.pkg}] ${latest.content}`); 
               lastLogRef.current = latest.ts;
            }
          }
        }
      } catch (err) {
        console.error("Failed to read log", err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Log Journal</Text>
      <ScrollView style={styles.scrollView}>
        {logs.map((log, index) => (
          <View key={index} style={styles.entryContainer}>
            <View style={styles.metaRow}>
               <Text style={styles.metaText}>{new Date(log.ts).toLocaleTimeString()} • {log.pkg}</Text>
            </View>
            <Text style={styles.contentText}>
              {log.content || <Text style={styles.emptyText}>[Empty Entry]</Text>}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // Terminal Black
    paddingTop: 50, 
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    paddingBottom: 10,
    color: '#00FF00', // Terminal Green
    fontFamily: 'FiraCode-Regular',
  },
  scrollView: {
    paddingHorizontal: 10,
  },
  entryContainer: {
    backgroundColor: 'transparent', // No card background
    paddingVertical: 5,
    marginBottom: 5,
    borderBottomWidth: 0, // No borders
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  metaText: {
    fontSize: 12,
    color: '#666', // Dimmed gray for meta
    fontFamily: 'FiraCode-Regular',
    // textTransform removed
  },
  contentText: {
    fontSize: 16,
    color: '#EEE', // Off-white for text
    lineHeight: 22,
    fontFamily: 'FiraCode-Regular',
  },
  emptyText: {
    color: '#444',
    fontStyle: 'italic',
  }
});

export default App;