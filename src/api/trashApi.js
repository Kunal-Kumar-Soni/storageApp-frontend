import { axiosWithCreds } from "./axiosInstances";

export async function getTrash(signal) {
  const { data } = await axiosWithCreds.get("/trash", { signal });
  return [
    ...data.directories.map(item => ({ ...item, type: "directory" })),
    ...data.files.map(item => ({ ...item, type: "file" })),
  ];
}

export function restoreItem(item) {
  return axiosWithCreds.patch(`/trash/${item.type}/${item._id}/restore`);
}

export function deleteItemForever(item) {
  return axiosWithCreds.delete(`/trash/${item.type}/${item._id}`);
}

export function emptyTrash() {
  return axiosWithCreds.delete("/trash");
}
