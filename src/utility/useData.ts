export default function useData(promise: Promise<any>) {
  let status = 'loading';
  let data: any = null;
  const resultPromise = promise.then((result: any) => {
    data = result;
    status = 'success';
  }).catch(() => {
    status = 'error';
  });
  function load() {
    switch (status) {
      case 'success':
        return data;
      case 'loading':
        throw resultPromise;
      case 'error':
        throw data;
    }
  }
  return load;
}
